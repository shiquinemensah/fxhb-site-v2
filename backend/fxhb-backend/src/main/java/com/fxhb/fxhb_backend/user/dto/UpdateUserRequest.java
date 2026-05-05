package com.fxhb.fxhb_backend.user.dto;

public record UpdateUserRequest(
        String name,
        String avatarUrl
) {
}
