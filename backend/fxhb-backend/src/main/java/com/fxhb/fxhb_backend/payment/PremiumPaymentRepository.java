package com.fxhb.fxhb_backend.payment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PremiumPaymentRepository extends JpaRepository<PremiumPayment, UUID> {
    Optional<PremiumPayment> findTopByUserIdOrderByCreatedAtDesc(UUID userId);
}
