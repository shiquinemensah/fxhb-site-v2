package com.fxhb.fxhb_backend.auth.dto;

public record RegisterRequest(
        String name,
        String email,
        String password,
        String subscriptionTier,
        String role
) {
}
