package com.fxhb.fxhb_backend.integration.dto;

import java.time.Instant;

public record BinanceConnectionResponse(
        boolean connected,
        String provider,
        String label,
        String status,
        String accountType,
        boolean canTrade,
        boolean canWithdraw,
        boolean canDeposit,
        Instant connectedAt,
        Instant lastSyncedAt
) {
}
