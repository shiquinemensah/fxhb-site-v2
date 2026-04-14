package com.fxhb.fxhb_backend.wallet.dto;

import java.util.List;

public record FxhbWalletResponse(
        String provider,
        int assetCount,
        List<FxhbWalletAssetResponse> balances
) {
}
