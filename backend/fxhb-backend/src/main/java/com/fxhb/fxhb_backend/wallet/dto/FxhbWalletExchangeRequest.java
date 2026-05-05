package com.fxhb.fxhb_backend.wallet.dto;

public record FxhbWalletExchangeRequest(
        String fromAsset,
        String toAsset,
        String fromAmount,
        String partnerProvider
) {
}
