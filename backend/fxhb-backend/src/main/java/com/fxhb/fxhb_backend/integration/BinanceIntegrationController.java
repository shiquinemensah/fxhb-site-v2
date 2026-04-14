package com.fxhb.fxhb_backend.integration;

import com.fxhb.fxhb_backend.integration.dto.BinanceConnectRequest;
import com.fxhb.fxhb_backend.integration.dto.BinanceConnectionResponse;
import com.fxhb.fxhb_backend.integration.dto.BinancePriceResponse;
import com.fxhb.fxhb_backend.integration.dto.BinanceTradeRequest;
import com.fxhb.fxhb_backend.integration.dto.BinanceTradeResponse;
import com.fxhb.fxhb_backend.integration.dto.BinanceWalletResponse;
import com.fxhb.fxhb_backend.security.AccessGuard;
import com.fxhb.fxhb_backend.security.AuthenticatedUser;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/integrations/binance")
public class BinanceIntegrationController {
    private final BinanceIntegrationService binanceIntegrationService;
    private final AccessGuard accessGuard;

    public BinanceIntegrationController(BinanceIntegrationService binanceIntegrationService, AccessGuard accessGuard) {
        this.binanceIntegrationService = binanceIntegrationService;
        this.accessGuard = accessGuard;
    }

    @GetMapping("/{userId}")
    public BinanceConnectionResponse getConnection(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return binanceIntegrationService.getConnection(userId);
    }

    @PostMapping("/{userId}/connect")
    public BinanceConnectionResponse connect(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID userId,
            @RequestBody BinanceConnectRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return binanceIntegrationService.connect(userId, request);
    }

    @GetMapping("/price")
    public BinancePriceResponse getPrice(@RequestParam String symbol) {
        return binanceIntegrationService.getPrice(symbol);
    }

    @GetMapping("/{userId}/wallet")
    public BinanceWalletResponse getWallet(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return binanceIntegrationService.getWallet(userId);
    }

    @PostMapping("/{userId}/orders")
    public BinanceTradeResponse placeTrade(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID userId,
            @RequestBody BinanceTradeRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        return binanceIntegrationService.placeTrade(userId, request);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void disconnect(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID userId) {
        accessGuard.requireSelfOrOwner(currentUser, userId);
        binanceIntegrationService.disconnect(userId);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }
}
