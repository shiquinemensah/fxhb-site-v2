package com.fxhb.fxhb_backend.market.dto;

import java.util.List;

public record BtcTradeActivityResponse(
        String symbol,
        String lastPrice,
        String priceChangePercent,
        String highPrice,
        String lowPrice,
        String volume,
        String quoteVolume,
        long closeTime,
        long tradeCount,
        List<BtcTradeTickResponse> recentTrades
) {
}
