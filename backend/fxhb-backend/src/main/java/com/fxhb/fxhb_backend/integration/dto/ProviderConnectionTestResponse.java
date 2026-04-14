package com.fxhb.fxhb_backend.integration.dto;

public record ProviderConnectionTestResponse(
        String provider,
        boolean connected,
        String status,
        String normalizedAddress
) {
}
