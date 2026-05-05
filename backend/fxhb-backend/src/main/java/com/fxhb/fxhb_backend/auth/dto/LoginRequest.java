package com.fxhb.fxhb_backend.auth.dto;

public record LoginRequest(
        String email,
        String password
) {
}
