package com.fxhb.fxhb_backend.integration;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "binance_connections", uniqueConstraints = @UniqueConstraint(columnNames = "user_id"))
public class BinanceConnection {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, name = "user_id", unique = true)
    private UUID userId;

    @Column(nullable = false, name = "encrypted_api_key", length = 1024)
    private String encryptedApiKey;

    @Column(nullable = false, name = "encrypted_api_secret", length = 1024)
    private String encryptedApiSecret;

    @Column(nullable = false, length = 120)
    private String label = "Binance Spot";

    @Column(nullable = false, name = "account_type", length = 40)
    private String accountType = "SPOT";

    @Column(nullable = false)
    private boolean canTrade;

    @Column(nullable = false)
    private boolean canWithdraw;

    @Column(nullable = false)
    private boolean canDeposit;

    @Column(name = "binance_uid")
    private Long binanceUid;

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @Column(nullable = false, name = "updated_at")
    private Instant updatedAt;

    @Column(name = "last_synced_at")
    private Instant lastSyncedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
        if (lastSyncedAt == null) {
            lastSyncedAt = now;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getEncryptedApiKey() {
        return encryptedApiKey;
    }

    public void setEncryptedApiKey(String encryptedApiKey) {
        this.encryptedApiKey = encryptedApiKey;
    }

    public String getEncryptedApiSecret() {
        return encryptedApiSecret;
    }

    public void setEncryptedApiSecret(String encryptedApiSecret) {
        this.encryptedApiSecret = encryptedApiSecret;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getAccountType() {
        return accountType;
    }

    public void setAccountType(String accountType) {
        this.accountType = accountType;
    }

    public boolean isCanTrade() {
        return canTrade;
    }

    public void setCanTrade(boolean canTrade) {
        this.canTrade = canTrade;
    }

    public boolean isCanWithdraw() {
        return canWithdraw;
    }

    public void setCanWithdraw(boolean canWithdraw) {
        this.canWithdraw = canWithdraw;
    }

    public boolean isCanDeposit() {
        return canDeposit;
    }

    public void setCanDeposit(boolean canDeposit) {
        this.canDeposit = canDeposit;
    }

    public Long getBinanceUid() {
        return binanceUid;
    }

    public void setBinanceUid(Long binanceUid) {
        this.binanceUid = binanceUid;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public Instant getLastSyncedAt() {
        return lastSyncedAt;
    }

    public void setLastSyncedAt(Instant lastSyncedAt) {
        this.lastSyncedAt = lastSyncedAt;
    }
}
