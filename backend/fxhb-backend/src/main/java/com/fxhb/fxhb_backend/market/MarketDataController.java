package com.fxhb.fxhb_backend.market;

import com.fxhb.fxhb_backend.market.dto.BtcTradeActivityResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/market")
public class MarketDataController {
    private final MarketDataService marketDataService;

    public MarketDataController(MarketDataService marketDataService) {
        this.marketDataService = marketDataService;
    }

    @GetMapping("/btc/activity")
    public BtcTradeActivityResponse getBtcActivity() {
        return marketDataService.getBtcActivity();
    }
}
