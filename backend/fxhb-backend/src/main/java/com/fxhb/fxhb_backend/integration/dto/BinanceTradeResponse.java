package com.fxhb.fxhb_backend.integration.dto;

public record BinanceTradeResponse(
        String provider,
        boolean testMode,
        String symbol,
        String side,
        String type,
        String status,
        String orderId,
        String executedQty,
        String cummulativeQuoteQty,
        String message,
        Object raw
) {
}
