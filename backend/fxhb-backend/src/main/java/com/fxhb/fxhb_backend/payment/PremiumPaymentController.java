package com.fxhb.fxhb_backend.payment;

import com.fxhb.fxhb_backend.payment.dto.PremiumPaymentResponse;
import com.fxhb.fxhb_backend.payment.dto.PremiumPaymentVerificationRequest;
import com.fxhb.fxhb_backend.security.AccessGuard;
import com.fxhb.fxhb_backend.security.AuthenticatedUser;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments/premium")
public class PremiumPaymentController {
    private final PremiumPaymentService premiumPaymentService;
    private final AccessGuard accessGuard;

    public PremiumPaymentController(PremiumPaymentService premiumPaymentService, AccessGuard accessGuard) {
        this.premiumPaymentService = premiumPaymentService;
        this.accessGuard = accessGuard;
    }

    @PostMapping("/{userId}/checkout")
    public PremiumPaymentResponse createCheckout(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return premiumPaymentService.createCheckout(userId);
    }

    @GetMapping("/{userId}")
    public PremiumPaymentResponse getStatus(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return premiumPaymentService.getStatus(userId);
    }

    @PostMapping("/{userId}/verify")
    public PremiumPaymentResponse verify(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID userId,
            @RequestBody PremiumPaymentVerificationRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return premiumPaymentService.verify(userId, request);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }
}
