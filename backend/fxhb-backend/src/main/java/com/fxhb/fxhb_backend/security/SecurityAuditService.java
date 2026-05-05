package com.fxhb.fxhb_backend.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class SecurityAuditService {
    private static final Logger log = LoggerFactory.getLogger("SECURITY_AUDIT");

    public void logAuthSuccess(String event, UUID userId, String email) {
        log.info("event={} outcome=success userId={} email={}", event, userId, email);
    }

    public void logAuthFailure(String event, String email, String reason) {
        log.warn("event={} outcome=failure email={} reason={}", event, email, reason);
    }

    public void logSensitiveAction(String event, UUID actorUserId, UUID targetUserId) {
        log.info("event={} actorUserId={} targetUserId={}", event, actorUserId, targetUserId);
    }
}
