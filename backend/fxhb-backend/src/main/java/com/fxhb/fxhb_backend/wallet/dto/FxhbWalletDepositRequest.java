package com.fxhb.fxhb_backend.wallet.dto;

public record FxhbWalletDepositRequest(
        String asset,
        String amount
) {
}
