package com.fxhb.fxhb_backend.security;

import com.fxhb.fxhb_backend.user.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
public class AuthTokenService {
    private final String jwtSecret;
    private final long accessTtlMinutes;

    public AuthTokenService(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.accessTtlMinutes:30}") long accessTtlMinutes
    ) {
        this.jwtSecret = jwtSecret;
        this.accessTtlMinutes = accessTtlMinutes;
    }

    public String issueToken(User user) {
        long expiresAt = Instant.now().plusSeconds(accessTtlMinutes * 60).toEpochMilli();
        String payload = user.getId() + "|" + user.getEmail() + "|" + user.getRole() + "|" + expiresAt;
        return base64Url(payload) + "." + sign(payload);
    }

    public AuthenticatedUser parseToken(String token) {
        if (token == null || token.isBlank() || !token.contains(".")) {
            throw new IllegalArgumentException("Invalid token.");
        }

        String[] parts = token.split("\\.", 2);
        String payload = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
        String expectedSignature = sign(payload);

        if (!expectedSignature.equals(parts[1])) {
            throw new IllegalArgumentException("Invalid token signature.");
        }

        String[] values = payload.split("\\|", 4);
        if (values.length != 4) {
            throw new IllegalArgumentException("Invalid token payload.");
        }

        long expiresAt = Long.parseLong(values[3]);
        if (Instant.now().toEpochMilli() > expiresAt) {
            throw new IllegalArgumentException("Token expired.");
        }

        return new AuthenticatedUser(UUID.fromString(values[0]), values[1], values[2]);
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("Could not sign authentication token.", exception);
        }
    }

    private String base64Url(String value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }
}
