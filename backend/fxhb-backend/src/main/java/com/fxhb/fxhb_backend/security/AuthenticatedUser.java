package com.fxhb.fxhb_backend.security;

import java.util.UUID;

public record AuthenticatedUser(
        UUID userId,
        String email,
        String role
) {
    public boolean isOwner() {
        return "owner".equalsIgnoreCase(role);
    }
}
