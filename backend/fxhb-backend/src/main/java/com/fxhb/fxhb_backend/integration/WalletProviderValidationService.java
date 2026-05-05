package com.fxhb.fxhb_backend.integration;

import com.fxhb.fxhb_backend.integration.dto.ProviderConnectionTestRequest;
import com.fxhb.fxhb_backend.integration.dto.ProviderConnectionTestResponse;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Set;

@Service
public class WalletProviderValidationService {
    private static final Set<String> SUPPORTED_PROVIDERS = Set.of("metamask", "trustwallet", "coinbase");

    public ProviderConnectionTestResponse test(String provider, ProviderConnectionTestRequest request) {
        String normalizedProvider = normalizeProvider(provider);
        String normalizedAddress = normalizeAddress(request == null ? null : request.address());

        if (!StringUtils.hasText(normalizedAddress)) {
            throw new IllegalArgumentException("Wallet address is required.");
        }

        if (!isSupportedAddress(normalizedAddress)) {
            throw new IllegalArgumentException("Enter a valid wallet address for this provider.");
        }

        return new ProviderConnectionTestResponse(
                normalizedProvider,
                true,
                "Connection test passed",
                normalizedAddress
        );
    }

    private String normalizeProvider(String provider) {
        String normalized = provider == null ? "" : provider.trim().toLowerCase();
        if (!SUPPORTED_PROVIDERS.contains(normalized)) {
            throw new IllegalArgumentException("Unsupported provider.");
        }
        return normalized;
    }

    private String normalizeAddress(String address) {
        return address == null ? "" : address.trim();
    }

    private boolean isSupportedAddress(String address) {
        if (address.startsWith("0x") && address.length() == 42) {
            return address.substring(2).matches("[0-9a-fA-F]{40}");
        }
        return address.matches("[13][a-km-zA-HJ-NP-Z1-9]{25,34}")
                || address.matches("bc1[ac-hj-np-z02-9]{11,71}");
    }
}
