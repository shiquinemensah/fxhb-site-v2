package com.fxhb.fxhb_backend.auth;

import com.fxhb.fxhb_backend.auth.dto.AuthResponse;
import com.fxhb.fxhb_backend.auth.dto.LoginRequest;
import com.fxhb.fxhb_backend.auth.dto.RegisterRequest;
import com.fxhb.fxhb_backend.security.AuthTokenService;
import com.fxhb.fxhb_backend.security.SecurityAuditService;
import com.fxhb.fxhb_backend.user.User;
import com.fxhb.fxhb_backend.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class AuthService {
    private static final String DEMO_PASSWORD = "DemoPass123!";
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthTokenService authTokenService;
    private final SecurityAuditService securityAuditService;
    private final boolean demoEnabled;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthTokenService authTokenService,
            SecurityAuditService securityAuditService,
            @Value("${app.demo.enabled:false}") boolean demoEnabled
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authTokenService = authTokenService;
        this.securityAuditService = securityAuditService;
        this.demoEnabled = demoEnabled;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (!StringUtils.hasText(email)) {
            throw new IllegalArgumentException("Email is required.");
        }
        if (!StringUtils.hasText(request.password()) || request.password().length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with that email already exists.");
        }

        User user = new User();
        user.setName(StringUtils.hasText(request.name()) ? request.name().trim() : "User");
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setSubscriptionTier(normalizeTier(request.subscriptionTier()));
        user.setRole(normalizeRole(request.role()));

        User saved = userRepository.save(user);
        securityAuditService.logAuthSuccess("register", saved.getId(), saved.getEmail());
        return toResponse(saved);
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    securityAuditService.logAuthFailure("login", email, "user_not_found");
                    return new IllegalArgumentException("No account found for that email.");
                });

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            securityAuditService.logAuthFailure("login", email, "invalid_password");
            throw new IllegalArgumentException("Incorrect password.");
        }

        securityAuditService.logAuthSuccess("login", user.getId(), user.getEmail());
        return toResponse(user);
    }

    public AuthResponse demoLogin(String accountType) {
        if (!demoEnabled) {
            throw new IllegalArgumentException("Demo login is disabled.");
        }

        String normalized = accountType == null ? "" : accountType.trim().toLowerCase();

        if (!"basic".equals(normalized) && !"premium".equals(normalized) && !"admin".equals(normalized)) {
            throw new IllegalArgumentException("Demo account type must be basic, premium, or admin.");
        }

        String email = switch (normalized) {
            case "premium" -> "demo-premium@fxhb.local";
            case "admin" -> "demo-admin@fxhb.local";
            default -> "demo-basic@fxhb.local";
        };

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> createDemoUser(normalized, email));

        if ("admin".equals(normalized)) {
            if (!"owner".equalsIgnoreCase(user.getRole())
                    || !"premium".equalsIgnoreCase(user.getSubscriptionTier())
                    || !user.isPremiumVerified()) {
                user.setName("FXHB ADMIN");
                user.setRole("owner");
                user.setSubscriptionTier("premium");
                user.setPremiumVerified(true);
                user = userRepository.save(user);
            }
        }

        if ("premium".equals(normalized) && !user.isPremiumVerified()) {
            user.setSubscriptionTier("premium");
            user.setPremiumVerified(true);
            user = userRepository.save(user);
        }

        if ("basic".equals(normalized) && (user.isPremiumVerified() || !"basic".equalsIgnoreCase(user.getSubscriptionTier()))) {
            user.setSubscriptionTier("basic");
            user.setPremiumVerified(false);
            user = userRepository.save(user);
        }
        securityAuditService.logAuthSuccess("demo_login", user.getId(), user.getEmail());
        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAvatarUrl(),
                authTokenService.issueToken(user),
                user.getSubscriptionTier(),
                user.isPremiumVerified(),
                user.getKycStatus(),
                user.getKycLevel(),
                user.isTwoFactorEnabled(),
                user.isHighAuthEnabled(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private String normalizeTier(String tier) {
        return "premium".equalsIgnoreCase(tier) ? "premium" : "basic";
    }

    private String normalizeRole(String role) {
        return "owner".equalsIgnoreCase(role) || "admin".equalsIgnoreCase(role) ? "owner" : "customer";
    }

    private User createDemoUser(String accountType, String email) {
        User user = new User();
        user.setName(
                "admin".equals(accountType)
                        ? "FXHB ADMIN"
                        : ("premium".equals(accountType) ? "Demo Premium" : "Demo Basic")
        );
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
        user.setRole("admin".equals(accountType) ? "owner" : "customer");
        user.setSubscriptionTier(("premium".equals(accountType) || "admin".equals(accountType)) ? "premium" : "basic");
        user.setPremiumVerified("premium".equals(accountType) || "admin".equals(accountType));
        return userRepository.save(user);
    }
}
