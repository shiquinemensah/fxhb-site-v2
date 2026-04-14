package com.fxhb.fxhb_backend.wallet.dto;

public record FxhbWalletTradeResponse(
        String provider,
        String routeType,
        String fromAsset,
        String toAsset,
        String debitedAmount,
        String creditedAmount,
        String rate,
        String message
) {
}
