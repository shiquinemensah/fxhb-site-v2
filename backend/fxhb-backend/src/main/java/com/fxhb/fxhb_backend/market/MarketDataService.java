package com.fxhb.fxhb_backend.market;

import com.fasterxml.jackson.databind.JsonNode;
import com.fxhb.fxhb_backend.integration.BinanceApiService;
import com.fxhb.fxhb_backend.market.dto.BtcTradeActivityResponse;
import com.fxhb.fxhb_backend.market.dto.BtcTradeTickResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class MarketDataService {
    private final BinanceApiService binanceApiService;

    public MarketDataService(BinanceApiService binanceApiService) {
        this.binanceApiService = binanceApiService;
    }

    public BtcTradeActivityResponse getBtcActivity() {
        JsonNode ticker = binanceApiService.fetch24HourTicker("BTCUSDT");
        JsonNode trades = binanceApiService.fetchRecentTrades("BTCUSDT", 12);

        List<BtcTradeTickResponse> recentTrades = new ArrayList<>();
        if (trades.isArray()) {
            trades.forEach(item -> recentTrades.add(
                    new BtcTradeTickResponse(
                            item.path("id").asLong(),
                            item.path("price").asText("0"),
                            item.path("qty").asText("0"),
                            item.path("quoteQty").asText("0"),
                            item.path("time").asLong(),
                            item.path("isBuyerMaker").asBoolean(false)
                    )
            ));
        }

        return new BtcTradeActivityResponse(
                ticker.path("symbol").asText("BTCUSDT"),
                ticker.path("lastPrice").asText("0"),
                ticker.path("priceChangePercent").asText("0"),
                ticker.path("highPrice").asText("0"),
                ticker.path("lowPrice").asText("0"),
                ticker.path("volume").asText("0"),
                ticker.path("quoteVolume").asText("0"),
                ticker.path("closeTime").asLong(),
                ticker.path("count").asLong(),
                recentTrades
        );
    }
}
