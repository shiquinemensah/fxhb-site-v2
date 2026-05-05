package com.fxhb.fxhb_backend.wallet;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FxhbWalletBalanceRepository extends JpaRepository<FxhbWalletBalance, UUID> {
    List<FxhbWalletBalance> findByUserId(UUID userId);
    Optional<FxhbWalletBalance> findByUserIdAndAsset(UUID userId, String asset);
}
