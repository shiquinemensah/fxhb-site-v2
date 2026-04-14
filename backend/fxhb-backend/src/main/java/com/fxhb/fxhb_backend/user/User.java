package com.fxhb.fxhb_backend.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class User {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 190)
    private String email;

    @Column(nullable = false, name = "password_hash", length = 255)
    private String passwordHash;

    @Lob
    @Column(name = "avatar_url", columnDefinition = "TEXT")
    private String avatarUrl;

    @Column(nullable = false, name = "subscription_tier", length = 20)
    private String subscriptionTier = "basic";

    @Column(nullable = false, name = "premium_verified")
    private boolean premiumVerified;

    @Column(nullable = false, name = "kyc_status", length = 30)
    private String kycStatus = "unverified";

    @Column(nullable = false, name = "kyc_level", length = 30)
    private String kycLevel = "standard";

    @Column(name = "kyc_legal_name", length = 160)
    private String kycLegalName;

    @Column(name = "kyc_country", length = 80)
    private String kycCountry;

    @Column(name = "kyc_document_type", length = 40)
    private String kycDocumentType;

    @Column(name = "kyc_document_number", length = 80)
    private String kycDocumentNumber;

    @Column(name = "kyc_reference", length = 120)
    private String kycReference;

    @Column(name = "kyc_submitted_at")
    private Instant kycSubmittedAt;

    @Column(name = "kyc_verified_at")
    private Instant kycVerifiedAt;

    @Column(nullable = false, name = "two_factor_enabled")
    private boolean twoFactorEnabled;

    @Column(nullable = false, name = "high_auth_enabled")
    private boolean highAuthEnabled;

    @Column(nullable = false, length = 20)
    private String role = "customer";

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @Column(nullable = false, name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email == null ? null : email.trim().toLowerCase();
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getSubscriptionTier() {
        return subscriptionTier;
    }

    public void setSubscriptionTier(String subscriptionTier) {
        this.subscriptionTier = subscriptionTier;
    }

    public boolean isPremiumVerified() {
        return premiumVerified;
    }

    public void setPremiumVerified(boolean premiumVerified) {
        this.premiumVerified = premiumVerified;
    }

    public String getKycStatus() {
        return kycStatus;
    }

    public void setKycStatus(String kycStatus) {
        this.kycStatus = kycStatus;
    }

    public String getKycLevel() {
        return kycLevel;
    }

    public void setKycLevel(String kycLevel) {
        this.kycLevel = kycLevel;
    }

    public String getKycLegalName() {
        return kycLegalName;
    }

    public void setKycLegalName(String kycLegalName) {
        this.kycLegalName = kycLegalName;
    }

    public String getKycCountry() {
        return kycCountry;
    }

    public void setKycCountry(String kycCountry) {
        this.kycCountry = kycCountry;
    }

    public String getKycDocumentType() {
        return kycDocumentType;
    }

    public void setKycDocumentType(String kycDocumentType) {
        this.kycDocumentType = kycDocumentType;
    }

    public String getKycDocumentNumber() {
        return kycDocumentNumber;
    }

    public void setKycDocumentNumber(String kycDocumentNumber) {
        this.kycDocumentNumber = kycDocumentNumber;
    }

    public String getKycReference() {
        return kycReference;
    }

    public void setKycReference(String kycReference) {
        this.kycReference = kycReference;
    }

    public Instant getKycSubmittedAt() {
        return kycSubmittedAt;
    }

    public void setKycSubmittedAt(Instant kycSubmittedAt) {
        this.kycSubmittedAt = kycSubmittedAt;
    }

    public Instant getKycVerifiedAt() {
        return kycVerifiedAt;
    }

    public void setKycVerifiedAt(Instant kycVerifiedAt) {
        this.kycVerifiedAt = kycVerifiedAt;
    }

    public boolean isTwoFactorEnabled() {
        return twoFactorEnabled;
    }

    public void setTwoFactorEnabled(boolean twoFactorEnabled) {
        this.twoFactorEnabled = twoFactorEnabled;
    }

    public boolean isHighAuthEnabled() {
        return highAuthEnabled;
    }

    public void setHighAuthEnabled(boolean highAuthEnabled) {
        this.highAuthEnabled = highAuthEnabled;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
