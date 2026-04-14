package com.fxhb.fxhb_backend.integration.dto;

import java.time.Instant;
import java.util.List;

public record BinanceWalletResponse(
        boolean connected,
        String provider,
        String accountType,
        int assetCount,
        Instant lastSyncedAt,
        List<BinanceWalletAssetResponse> balances
) {
}
