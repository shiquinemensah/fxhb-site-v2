package com.fxhb.fxhb_backend.user.dto;

public record UpdateSecurityRequest(
        boolean twoFactorEnabled,
        boolean highAuthEnabled
) {
}
