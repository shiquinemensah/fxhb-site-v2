package com.fxhb.fxhb_backend.user;

import com.fxhb.fxhb_backend.security.SecurityAuditService;
import com.fxhb.fxhb_backend.user.dto.KycReviewRequest;
import com.fxhb.fxhb_backend.user.dto.KycSubmissionRequest;
import com.fxhb.fxhb_backend.user.dto.UpdatePasswordRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateSecurityRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateSubscriptionRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateUserRequest;
import com.fxhb.fxhb_backend.user.dto.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityAuditService securityAuditService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, SecurityAuditService securityAuditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.securityAuditService = securityAuditService;
    }

    public UserResponse getUser(UUID id) {
        return toResponse(findUser(id));
    }

    public UserResponse updateUser(UUID id, UpdateUserRequest request) {
        User user = findUser(id);
        if (StringUtils.hasText(request.name())) {
            user.setName(request.name().trim());
        }
        user.setAvatarUrl(normalizeOptional(request.avatarUrl()));
        return toResponse(userRepository.save(user));
    }

    public void updatePassword(UUID id, UpdatePasswordRequest request) {
        if (!StringUtils.hasText(request.password()) || request.password().length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters.");
        }
        User user = findUser(id);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        userRepository.save(user);
        securityAuditService.logSensitiveAction("password_update", id, id);
    }

    public UserResponse updateSubscription(UUID id, UpdateSubscriptionRequest request) {
        User user = findUser(id);
        if ("premium".equalsIgnoreCase(request.subscriptionTier())) {
            user.setSubscriptionTier("premium");
            user.setPremiumVerified(false);
        } else {
            user.setSubscriptionTier("basic");
            user.setPremiumVerified(false);
        }
        User saved = userRepository.save(user);
        securityAuditService.logSensitiveAction("subscription_update", id, id);
        return toResponse(saved);
    }

    public UserResponse submitKyc(UUID id, KycSubmissionRequest request) {
        User user = findUser(id);
        if (!StringUtils.hasText(request.legalName())
                || !StringUtils.hasText(request.country())
                || !StringUtils.hasText(request.documentType())
                || !StringUtils.hasText(request.documentNumber())) {
            throw new IllegalArgumentException("Complete the identity fields before submitting verification.");
        }

        user.setKycLegalName(request.legalName().trim());
        user.setKycCountry(request.country().trim());
        user.setKycDocumentType(request.documentType().trim());
        user.setKycDocumentNumber(maskDocumentNumber(request.documentNumber()));
        user.setKycReference(normalizeOptional(request.reference()));
        user.setKycStatus("pending_review");
        user.setKycLevel("enhanced");
        user.setKycSubmittedAt(Instant.now());
        user.setKycVerifiedAt(null);
        user.setHighAuthEnabled(false);

        User saved = userRepository.save(user);
        securityAuditService.logSensitiveAction("kyc_submit", id, id);
        return toResponse(saved);
    }

    public UserResponse reviewKyc(UUID id, KycReviewRequest request, UUID actorId) {
        User user = findUser(id);
        String status = normalizeKycStatus(request.status());
        String level = normalizeKycLevel(request.level());

        user.setKycStatus(status);
        user.setKycLevel(level);
        user.setKycVerifiedAt("verified".equals(status) ? Instant.now() : null);
        if (!"verified".equals(status)) {
            user.setHighAuthEnabled(false);
        }

        User saved = userRepository.save(user);
        securityAuditService.logSensitiveAction("kyc_review_" + status, actorId, id);
        return toResponse(saved);
    }

    public UserResponse updateSecurity(UUID id, UpdateSecurityRequest request) {
        User user = findUser(id);
        user.setTwoFactorEnabled(request.twoFactorEnabled());
        if (request.highAuthEnabled() && !"verified".equalsIgnoreCase(user.getKycStatus())) {
            throw new IllegalArgumentException("High authentication requires a verified identity check.");
        }
        user.setHighAuthEnabled(request.highAuthEnabled());
        User saved = userRepository.save(user);
        securityAuditService.logSensitiveAction("security_update", id, id);
        return toResponse(saved);
    }

    public void deleteUser(UUID id) {
        userRepository.delete(findUser(id));
        securityAuditService.logSensitiveAction("account_delete", id, id);
    }

    private User findUser(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAvatarUrl(),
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

    private String normalizeOptional(String value) {
        return StringUtils.hasText(value) ? value.trim() : "";
    }

    private String maskDocumentNumber(String value) {
        String compact = value == null ? "" : value.replaceAll("\\s+", "");
        if (compact.length() <= 4) {
            return compact;
        }
        return "****" + compact.substring(compact.length() - 4);
    }

    private String normalizeKycStatus(String status) {
        String normalized = status == null ? "" : status.trim().toLowerCase();
        return switch (normalized) {
            case "verified" -> "verified";
            case "rejected" -> "rejected";
            case "pending_review" -> "pending_review";
            default -> throw new IllegalArgumentException("Invalid KYC status.");
        };
    }

    private String normalizeKycLevel(String level) {
        String normalized = level == null ? "" : level.trim().toLowerCase();
        return switch (normalized) {
            case "high" -> "high";
            case "enhanced" -> "enhanced";
            default -> "standard";
        };
    }
}
