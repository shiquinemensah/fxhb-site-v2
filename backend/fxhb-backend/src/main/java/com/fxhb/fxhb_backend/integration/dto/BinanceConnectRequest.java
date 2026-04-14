package com.fxhb.fxhb_backend.integration.dto;

public record BinanceConnectRequest(
        String apiKey,
        String apiSecret,
        String label
) {
}
