package com.fxhb.fxhb_backend.wallet;

import com.fxhb.fxhb_backend.security.AccessGuard;
import com.fxhb.fxhb_backend.security.AuthenticatedUser;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletDepositRequest;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletExchangeRequest;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletResponse;
import com.fxhb.fxhb_backend.wallet.dto.FxhbWalletTradeResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/wallets/fxhb")
public class FxhbWalletController {
    private final FxhbWalletService fxhbWalletService;
    private final AccessGuard accessGuard;

    public FxhbWalletController(FxhbWalletService fxhbWalletService, AccessGuard accessGuard) {
        this.fxhbWalletService = fxhbWalletService;
        this.accessGuard = accessGuard;
    }

    @GetMapping("/{userId}")
    public FxhbWalletResponse getWallet(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return fxhbWalletService.getWallet(userId);
    }

    @PostMapping("/{userId}/deposit")
    public FxhbWalletResponse deposit(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID userId,
            @RequestBody FxhbWalletDepositRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return fxhbWalletService.deposit(userId, request);
    }

    @PostMapping("/{userId}/exchange")
    public FxhbWalletTradeResponse exchange(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID userId,
            @RequestBody FxhbWalletExchangeRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return fxhbWalletService.exchange(userId, request);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }
}
