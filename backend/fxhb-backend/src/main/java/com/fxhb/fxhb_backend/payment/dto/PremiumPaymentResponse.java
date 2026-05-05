package com.fxhb.fxhb_backend.payment.dto;

import java.time.Instant;

public record PremiumPaymentResponse(
        String plan,
        String status,
        String amount,
        String currency,
        String reference,
        Instant createdAt,
        Instant verifiedAt
) {
}
