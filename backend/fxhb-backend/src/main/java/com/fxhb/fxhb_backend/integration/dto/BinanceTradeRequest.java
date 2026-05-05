package com.fxhb.fxhb_backend.integration.dto;

public record BinanceTradeRequest(
        String symbol,
        String side,
        String type,
        String quantity,
        String quoteOrderQty,
        String price,
        String timeInForce,
        boolean testMode
) {
}
