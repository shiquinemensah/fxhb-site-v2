package com.fxhb.fxhb_backend.payment;

import com.fxhb.fxhb_backend.payment.dto.PremiumPaymentResponse;
import com.fxhb.fxhb_backend.payment.dto.PremiumPaymentVerificationRequest;
import com.fxhb.fxhb_backend.user.User;
import com.fxhb.fxhb_backend.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Service
public class PremiumPaymentService {
    private static final BigDecimal PREMIUM_PRICE = new BigDecimal("40.00");

    private final PremiumPaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public PremiumPaymentService(PremiumPaymentRepository paymentRepository, UserRepository userRepository) {
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }

    public PremiumPaymentResponse createCheckout(UUID userId) {
        User user = findUser(userId);
        if (user.isPremiumVerified() && "premium".equalsIgnoreCase(user.getSubscriptionTier())) {
            return new PremiumPaymentResponse("premium", "verified", "40.00", "GBP", null, null, Instant.now());
        }

        PremiumPayment payment = new PremiumPayment();
        payment.setUserId(userId);
        payment.setAmount(PREMIUM_PRICE);
        payment.setCurrency("GBP");
        payment.setStatus("pending");
        payment.setReference(buildReference(userId));
        return toResponse(paymentRepository.save(payment));
    }

    public PremiumPaymentResponse getStatus(UUID userId) {
        User user = findUser(userId);
        if (user.isPremiumVerified() && "premium".equalsIgnoreCase(user.getSubscriptionTier())) {
            return paymentRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                    .map(this::toResponse)
                    .orElse(new PremiumPaymentResponse("premium", "verified", "40.00", "GBP", null, null, Instant.now()));
        }

        return paymentRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(this::toResponse)
                .orElse(new PremiumPaymentResponse("premium", "not_started", "40.00", "GBP", null, null, null));
    }

    public PremiumPaymentResponse verify(UUID userId, PremiumPaymentVerificationRequest request) {
        if (!StringUtils.hasText(request.paymentReference())) {
            throw new IllegalArgumentException("Payment reference is required.");
        }

        User user = findUser(userId);
        PremiumPayment payment = paymentRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new IllegalArgumentException("No premium payment is pending for this user."));

        if (!payment.getReference().equalsIgnoreCase(request.paymentReference().trim())) {
            throw new IllegalArgumentException("Payment reference does not match the pending premium payment.");
        }

        payment.setStatus("verified");
        payment.setVerifiedAt(Instant.now());
        paymentRepository.save(payment);

        user.setSubscriptionTier("premium");
        user.setPremiumVerified(true);
        userRepository.save(user);

        return toResponse(payment);
    }

    private User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
    }

    private PremiumPaymentResponse toResponse(PremiumPayment payment) {
        return new PremiumPaymentResponse(
                "premium",
                payment.getStatus(),
                payment.getAmount().setScale(2).toPlainString(),
                payment.getCurrency(),
                payment.getReference(),
                payment.getCreatedAt(),
                payment.getVerifiedAt()
        );
    }

    private String buildReference(UUID userId) {
        String shortId = userId.toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
        return "FXHB-PREM-" + shortId;
    }
}
