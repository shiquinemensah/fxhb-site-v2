package com.fxhb.fxhb_backend.user.dto;

public record KycSubmissionRequest(
        String legalName,
        String country,
        String documentType,
        String documentNumber,
        String reference
) {
}
