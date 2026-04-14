package com.fxhb.fxhb_backend.market.dto;

public record BtcTradeTickResponse(
        long id,
        String price,
        String quantity,
        String quoteQuantity,
        long time,
        boolean buyerMaker
) {
}
