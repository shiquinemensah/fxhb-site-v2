package com.fxhb.fxhb_backend.integration;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BinanceConnectionRepository extends JpaRepository<BinanceConnection, UUID> {
    Optional<BinanceConnection> findByUserId(UUID userId);
    void deleteByUserId(UUID userId);
}
