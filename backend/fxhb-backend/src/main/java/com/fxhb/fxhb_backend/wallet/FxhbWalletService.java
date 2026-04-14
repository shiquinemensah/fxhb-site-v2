package com.fxhb.fxhb_backend.wallet;

import com.fasterxml.jackson.databind.JsonNode;
import com.fxhb.fxhb_backend.integration.BinanceApiService;
import com.fxhb.fxhb_backend.security.SecurityAuditService;
import com.fxhb.fxhb_backend.user.User;
import com.fxhb.fxhb_backend.user.UserRepository;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletAssetResponse;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletDepositRequest;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletExchangeRequest;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletResponse;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletTradeResponse;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.MathContext;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class FxhbWalletService {
    private static final MathContext MATH = MathContext.DECIMAL64;
    private static final Set<String> SUPPORTED_FIAT_ASSETS = Set.of("NGN", "USD", "EUR");
    private static final Set<String> SUPPORTED_CRYPTO_ASSETS = Set.of("USDT", "BTC", "ETH", "SOL", "BNB");
    private static final Set<String> SUPPORTED_PARTNER_PROVIDERS = Set.of("binance", "fxhb_partner_binance");

    private final FxhbWalletBalanceRepository balanceRepository;
    private final UserRepository userRepository;
    private final BinanceApiService binanceApiService;
    private final SecurityAuditService securityAuditService;
    private final BigDecimal maxUsdEquivalent;
    private final BigDecimal ngnUsdRate;
    private final BigDecimal eurUsdRate;

    public FxhbWalletService(
            FxhbWalletBalanceRepository balanceRepository,
            UserRepository userRepository,
            BinanceApiService binanceApiService,
            SecurityAuditService securityAuditService,
            @org.springframework.beans.factory.annotation.Value("${app.wallet.exchange.maxUsdEquivalent:25000}") BigDecimal maxUsdEquivalent,
            @org.springframework.beans.factory.annotation.Value("${app.market.fx-rates.ngn-usd:0.00062}") BigDecimal ngnUsdRate,
            @org.springframework.beans.factory.annotation.Value("${app.market.fx-rates.eur-usd:1.09}") BigDecimal eurUsdRate
    ) {
        this.balanceRepository = balanceRepository;
        this.userRepository = userRepository;
        this.binanceApiService = binanceApiService;
        this.securityAuditService = securityAuditService;
        this.maxUsdEquivalent = maxUsdEquivalent;
        this.ngnUsdRate = ngnUsdRate;
        this.eurUsdRate = eurUsdRate;
    }

    public FxhbWalletResponse getWallet(UUID userId) {
        ensureUser(userId);
        List<FxhbWalletAssetResponse> balances = balanceRepository.findByUserId(userId).stream()
                .sorted(Comparator.comparing(FxhbWalletBalance::getAsset))
                .map(item -> new FxhbWalletAssetResponse(item.getAsset(), item.getBalance().stripTrailingZeros().toPlainString()))
                .toList();

        return new FxhbWalletResponse("fxhb_wallet", balances.size(), balances);
    }

    public FxhbWalletResponse deposit(UUID userId, FxhbWalletDepositRequest request) {
        ensureUser(userId);
        String asset = normalizeAsset(request.asset());
        ensureSupportedAsset(asset);
        BigDecimal amount = parsePositiveAmount(request.amount(), "Deposit amount must be greater than 0.");

        FxhbWalletBalance balance = getOrCreate(userId, asset);
        balance.setBalance(balance.getBalance().add(amount));
        balanceRepository.save(balance);
        return getWallet(userId);
    }

    public FxhbWalletTradeResponse exchange(UUID userId, FxhbWalletExchangeRequest request) {
        User user = requirePremiumVerifiedUser(userId);
        String fromAsset = normalizeAsset(request.fromAsset());
        String toAsset = normalizeAsset(request.toAsset());
        ensureSupportedAsset(fromAsset);
        ensureSupportedAsset(toAsset);
        if (fromAsset.equals(toAsset)) {
            throw new IllegalArgumentException("Choose two different assets to exchange.");
        }

        BigDecimal fromAmount = parsePositiveAmount(request.fromAmount(), "Exchange amount must be greater than 0.");
        BigDecimal usdEquivalent = resolveUsdValue(fromAsset, fromAmount);
        if (usdEquivalent.compareTo(maxUsdEquivalent) > 0) {
            throw new IllegalArgumentException("Exchange amount exceeds the per-transaction security limit.");
        }

        FxhbWalletBalance fromBalance = getOrCreate(userId, fromAsset);
        if (fromBalance.getBalance().compareTo(fromAmount) < 0) {
            throw new IllegalArgumentException("Insufficient FXHB wallet balance.");
        }

        String provider = normalizePartnerProvider(request.partnerProvider());
        BigDecimal rate = resolveCrossRate(fromAsset, toAsset);
        BigDecimal credited = fromAmount.multiply(rate, MATH);

        fromBalance.setBalance(fromBalance.getBalance().subtract(fromAmount));
        FxhbWalletBalance toBalance = getOrCreate(userId, toAsset);
        toBalance.setBalance(toBalance.getBalance().add(credited));

        balanceRepository.save(fromBalance);
        balanceRepository.save(toBalance);
        securityAuditService.logSensitiveAction("fxhb_wallet_exchange", user.getId(), user.getId());

        return new FxhbWalletTradeResponse(
                provider,
                isCryptoAsset(toAsset) ? "partner_conversion" : "wallet_exchange",
                fromAsset,
                toAsset,
                fromAmount.stripTrailingZeros().toPlainString(),
                credited.stripTrailingZeros().toPlainString(),
                rate.stripTrailingZeros().toPlainString(),
                isCryptoAsset(toAsset)
                        ? "FXHB wallet conversion completed through the partner liquidity route."
                        : "FXHB wallet exchange completed."
        );
    }

    private void ensureUser(UUID userId) {
        requireUser(userId);
    }

    private FxhbWalletBalance getOrCreate(UUID userId, String asset) {
        return balanceRepository.findByUserIdAndAsset(userId, asset)
                .orElseGet(() -> {
                    FxhbWalletBalance balance = new FxhbWalletBalance();
                    balance.setUserId(userId);
                    balance.setAsset(asset);
                    balance.setBalance(BigDecimal.ZERO);
                    return balance;
                });
    }

    private BigDecimal resolveCrossRate(String fromAsset, String toAsset) {
        if (isFiatAsset(fromAsset) && isFiatAsset(toAsset)) {
            return resolveUsdRate(fromAsset).divide(resolveUsdRate(toAsset), MATH);
        }
        if (isFiatAsset(fromAsset) && isCryptoAsset(toAsset)) {
            BigDecimal usdValue = resolveUsdRate(fromAsset);
            BigDecimal cryptoPrice = fetchUsdtPrice(toAsset);
            return usdValue.divide(cryptoPrice, MATH);
        }
        if (isCryptoAsset(fromAsset) && isFiatAsset(toAsset)) {
            BigDecimal cryptoUsd = resolveUsdValue(fromAsset, BigDecimal.ONE);
            return cryptoUsd.divide(resolveUsdRate(toAsset), MATH);
        }
        if ("USDT".equals(fromAsset)) {
            return BigDecimal.ONE.divide(fetchUsdtPrice(toAsset), MATH);
        }
        if ("USDT".equals(toAsset)) {
            return fetchUsdtPrice(fromAsset);
        }
        BigDecimal fromUsdt = fetchUsdtPrice(fromAsset);
        BigDecimal toUsdt = fetchUsdtPrice(toAsset);
        return fromUsdt.divide(toUsdt, MATH);
    }

    private BigDecimal fetchUsdtPrice(String asset) {
        if ("USDT".equals(asset)) {
            return BigDecimal.ONE;
        }
        JsonNode ticker = binanceApiService.fetchTickerPrice(asset + "USDT");
        return new BigDecimal(ticker.get("price").asText("0"));
    }

    private BigDecimal resolveUsdValue(String asset, BigDecimal amount) {
        if (isFiatAsset(asset)) {
            return amount.multiply(resolveUsdRate(asset), MATH);
        }
        return amount.multiply(fetchUsdtPrice(asset), MATH);
    }

    private BigDecimal resolveUsdRate(String fiatAsset) {
        return switch (fiatAsset) {
            case "USD" -> BigDecimal.ONE;
            case "NGN" -> ngnUsdRate;
            case "EUR" -> eurUsdRate;
            default -> throw new IllegalArgumentException("Unsupported fiat asset.");
        };
    }

    private BigDecimal parsePositiveAmount(String raw, String message) {
        try {
            BigDecimal amount = new BigDecimal(StringUtils.trimWhitespace(raw));
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException(message);
            }
            return amount;
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(message);
        }
    }

    private String normalizeAsset(String asset) {
        if (!StringUtils.hasText(asset)) {
            throw new IllegalArgumentException("Asset is required.");
        }
        return asset.trim().toUpperCase();
    }

    private void ensureSupportedAsset(String asset) {
        if (!SUPPORTED_FIAT_ASSETS.contains(asset) && !SUPPORTED_CRYPTO_ASSETS.contains(asset)) {
            throw new IllegalArgumentException("Unsupported FXHB wallet asset.");
        }
    }

    private String normalizePartnerProvider(String partnerProvider) {
        String normalized = StringUtils.hasText(partnerProvider) ? partnerProvider.trim().toLowerCase() : "fxhb_partner_binance";
        if (!SUPPORTED_PARTNER_PROVIDERS.contains(normalized)) {
            throw new IllegalArgumentException("Unsupported partner provider.");
        }
        return normalized;
    }

    private boolean isFiatAsset(String asset) {
        return SUPPORTED_FIAT_ASSETS.contains(asset);
    }

    private boolean isCryptoAsset(String asset) {
        return SUPPORTED_CRYPTO_ASSETS.contains(asset);
    }

    private User requireUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
    }

    private User requirePremiumVerifiedUser(UUID userId) {
        User user = requireUser(userId);
        boolean premium = "premium".equalsIgnoreCase(user.getSubscriptionTier()) && user.isPremiumVerified();
        if (!premium) {
            throw new IllegalArgumentException("Premium verification is required for FXHB partner conversions.");
        }
        return user;
    }
}
