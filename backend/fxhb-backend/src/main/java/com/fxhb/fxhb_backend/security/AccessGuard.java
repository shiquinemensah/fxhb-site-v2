package com.fxhb.fxhb_backend.security;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Component
public class AccessGuard {
    public void requireSelfOrOwner(AuthenticatedUser currentUser, UUID targetUserId) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        if (currentUser.isOwner()) {
            return;
        }
        if (!currentUser.userId().equals(targetUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another user's account.");
        }
    }

    public void requireOwner(AuthenticatedUser currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        if (!currentUser.isOwner()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Owner access is required.");
        }
    }
}
