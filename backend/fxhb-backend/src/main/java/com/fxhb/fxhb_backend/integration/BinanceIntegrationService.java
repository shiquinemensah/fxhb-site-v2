package com.fxhb.fxhb_backend.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fxhb.fxhb_backend.integration.dto.BinanceConnectRequest;
import com.fxhb.fxhb_backend.integration.dto.BinanceConnectionResponse;
import com.fxhb.fxhb_backend.integration.dto.BinancePriceResponse;
import com.fxhb.fxhb_backend.integration.dto.BinanceTradeRequest;
import com.fxhb.fxhb_backend.integration.dto.BinanceTradeResponse;
import com.fxhb.fxhb_backend.integration.dto.BinanceWalletAssetResponse;
import com.fxhb.fxhb_backend.integration.dto.BinanceWalletResponse;
import com.fxhb.fxhb_backend.security.SecurityAuditService;
import com.fxhb.fxhb_backend.user.User;
import com.fxhb.fxhb_backend.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class BinanceIntegrationService {
    private final BinanceConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final BinanceApiService binanceApiService;
    private final SecretValueService secretValueService;
    private final SecurityAuditService securityAuditService;

    public BinanceIntegrationService(
            BinanceConnectionRepository connectionRepository,
            UserRepository userRepository,
            BinanceApiService binanceApiService,
            SecretValueService secretValueService,
            SecurityAuditService securityAuditService
    ) {
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
        this.binanceApiService = binanceApiService;
        this.secretValueService = secretValueService;
        this.securityAuditService = securityAuditService;
    }

    public BinanceConnectionResponse getConnection(UUID userId) {
        return connectionRepository.findByUserId(userId)
                .map(this::toResponse)
                .orElse(new BinanceConnectionResponse(
                        false,
                        "binance",
                        "Binance Spot",
                        "Not connected",
                        null,
                        false,
                        false,
                        false,
                        null,
                        null
                ));
    }

    public BinanceConnectionResponse connect(UUID userId, BinanceConnectRequest request) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found.");
        }
        if (!StringUtils.hasText(request.apiKey()) || !StringUtils.hasText(request.apiSecret())) {
            throw new IllegalArgumentException("Binance API key and secret are required.");
        }

        JsonNode account = binanceApiService.fetchAccount(request.apiKey().trim(), request.apiSecret().trim());
        BinanceConnection connection = connectionRepository.findByUserId(userId).orElseGet(BinanceConnection::new);

        connection.setUserId(userId);
        connection.setEncryptedApiKey(secretValueService.encrypt(request.apiKey().trim()));
        connection.setEncryptedApiSecret(secretValueService.encrypt(request.apiSecret().trim()));
        connection.setLabel(StringUtils.hasText(request.label()) ? request.label().trim() : "Binance Spot");
        connection.setAccountType(textOrDefault(account.get("accountType"), "SPOT"));
        connection.setCanTrade(booleanOrFalse(account.get("canTrade")));
        connection.setCanWithdraw(booleanOrFalse(account.get("canWithdraw")));
        connection.setCanDeposit(booleanOrFalse(account.get("canDeposit")));
        if (account.hasNonNull("uid")) {
            connection.setBinanceUid(account.get("uid").asLong());
        }
        connection.setLastSyncedAt(Instant.now());

        return toResponse(connectionRepository.save(connection));
    }

    public BinanceWalletResponse getWallet(UUID userId) {
        BinanceConnection connection = connectionRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("No Binance connection found."));

        JsonNode account = binanceApiService.fetchAccount(
                secretValueService.decrypt(connection.getEncryptedApiKey()),
                secretValueService.decrypt(connection.getEncryptedApiSecret())
        );

        connection.setAccountType(textOrDefault(account.get("accountType"), connection.getAccountType()));
        connection.setCanTrade(booleanOrFalse(account.get("canTrade")));
        connection.setCanWithdraw(booleanOrFalse(account.get("canWithdraw")));
        connection.setCanDeposit(booleanOrFalse(account.get("canDeposit")));
        if (account.hasNonNull("uid")) {
            connection.setBinanceUid(account.get("uid").asLong());
        }
        connection.setLastSyncedAt(Instant.now());
        connectionRepository.save(connection);

        List<BinanceWalletAssetResponse> balances = new ArrayList<>();
        JsonNode balancesNode = account.get("balances");
        if (balancesNode != null && balancesNode.isArray()) {
            for (JsonNode item : balancesNode) {
                BigDecimal free = decimalOrZero(item.get("free"));
                BigDecimal locked = decimalOrZero(item.get("locked"));
                BigDecimal total = free.add(locked);
                if (total.compareTo(BigDecimal.ZERO) <= 0) {
                    continue;
                }
                balances.add(new BinanceWalletAssetResponse(
                        textOrDefault(item.get("asset"), ""),
                        free.stripTrailingZeros().toPlainString(),
                        locked.stripTrailingZeros().toPlainString(),
                        total.stripTrailingZeros().toPlainString()
                ));
            }
        }

        balances.sort(Comparator.comparing(BinanceWalletAssetResponse::asset));

        return new BinanceWalletResponse(
                true,
                "binance",
                connection.getAccountType(),
                balances.size(),
                connection.getLastSyncedAt(),
                balances
        );
    }

    public void disconnect(UUID userId) {
        connectionRepository.deleteByUserId(userId);
    }

    public BinancePriceResponse getPrice(String symbol) {
        if (!StringUtils.hasText(symbol)) {
            throw new IllegalArgumentException("Symbol is required.");
        }
        JsonNode ticker = binanceApiService.fetchTickerPrice(symbol.trim().toUpperCase());
        return new BinancePriceResponse(
                textOrDefault(ticker.get("symbol"), symbol.trim().toUpperCase()),
                textOrDefault(ticker.get("price"), "0")
        );
    }

    public BinanceTradeResponse placeTrade(UUID userId, BinanceTradeRequest request) {
        User user = requirePremiumUser(userId);
        BinanceConnection connection = connectionRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("No Binance connection found."));

        if (!connection.isCanTrade()) {
            throw new IllegalArgumentException("This Binance API key does not have trading permission enabled.");
        }
        if (!StringUtils.hasText(request.symbol()) || !StringUtils.hasText(request.side()) || !StringUtils.hasText(request.type())) {
            throw new IllegalArgumentException("Symbol, side, and type are required.");
        }
        if ("MARKET".equalsIgnoreCase(request.type())
                && !StringUtils.hasText(request.quantity())
                && !StringUtils.hasText(request.quoteOrderQty())) {
            throw new IllegalArgumentException("Market orders require quantity or quoteOrderQty.");
        }
        if ("LIMIT".equalsIgnoreCase(request.type())
                && (!StringUtils.hasText(request.quantity())
                || !StringUtils.hasText(request.price())
                || !StringUtils.hasText(request.timeInForce()))) {
            throw new IllegalArgumentException("Limit orders require quantity, price, and timeInForce.");
        }

        JsonNode response = binanceApiService.placeOrder(
                secretValueService.decrypt(connection.getEncryptedApiKey()),
                secretValueService.decrypt(connection.getEncryptedApiSecret()),
                request
        );

        connection.setLastSyncedAt(Instant.now());
        connectionRepository.save(connection);
        securityAuditService.logSensitiveAction("binance_trade_submitted", user.getId(), user.getId());

        return new BinanceTradeResponse(
                "binance",
                request.testMode(),
                request.symbol().trim().toUpperCase(),
                request.side().trim().toUpperCase(),
                request.type().trim().toUpperCase(),
                textOrDefault(response.get("status"), request.testMode() ? "TEST_ACCEPTED" : "SUBMITTED"),
                textOrDefault(response.get("orderId"), request.testMode() ? "TEST" : ""),
                textOrDefault(response.get("executedQty"), "0"),
                textOrDefault(response.get("cummulativeQuoteQty"), "0"),
                request.testMode() ? "Binance test order validated." : "Binance order submitted.",
                response
        );
    }

    private User requirePremiumUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        boolean premium = "premium".equalsIgnoreCase(user.getSubscriptionTier()) && user.isPremiumVerified();
        if (!premium) {
            throw new IllegalArgumentException("Premium verification is required for partner trading.");
        }
        return user;
    }

    private BinanceConnectionResponse toResponse(BinanceConnection connection) {
        return new BinanceConnectionResponse(
                true,
                "binance",
                connection.getLabel(),
                "Connected",
                connection.getAccountType(),
                connection.isCanTrade(),
                connection.isCanWithdraw(),
                connection.isCanDeposit(),
                connection.getCreatedAt(),
                connection.getLastSyncedAt()
        );
    }

    private String textOrDefault(JsonNode node, String fallback) {
        return node != null && !node.isNull() ? node.asText() : fallback;
    }

    private boolean booleanOrFalse(JsonNode node) {
        return node != null && node.asBoolean(false);
    }

    private BigDecimal decimalOrZero(JsonNode node) {
        if (node == null || node.isNull()) {
            return BigDecimal.ZERO;
        }
        try {
            return new BigDecimal(node.asText("0"));
        } catch (Exception exception) {
            return BigDecimal.ZERO;
        }
    }
}
