package com.fxhb.fxhb_backend.auth.dto;

import java.time.Instant;
import java.util.UUID;

public record AuthResponse(
        UUID id,
        String name,
        String email,
        String avatarUrl,
        String token,
        String subscriptionTier,
        boolean premiumVerified,
        String kycStatus,
        String kycLevel,
        boolean twoFactorEnabled,
        boolean highAuthEnabled,
        String role,
        Instant createdAt
) {
}
