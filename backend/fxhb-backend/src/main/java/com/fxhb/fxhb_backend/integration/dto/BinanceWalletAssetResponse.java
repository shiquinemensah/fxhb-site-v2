package com.fxhb.fxhb_backend.integration.dto;

public record BinanceWalletAssetResponse(
        String asset,
        String free,
        String locked,
        String total
) {
}
