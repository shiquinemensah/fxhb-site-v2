package com.fxhb.fxhb_backend.user.dto;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        String avatarUrl,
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
