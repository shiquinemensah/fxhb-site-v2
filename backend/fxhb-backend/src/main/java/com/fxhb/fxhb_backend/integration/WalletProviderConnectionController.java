package com.fxhb.fxhb_backend.integration;

import com.fxhb.fxhb_backend.integration.dto.ProviderConnectionTestRequest;
import com.fxhb.fxhb_backend.integration.dto.ProviderConnectionTestResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/integrations/providers")
public class WalletProviderConnectionController {
    private final WalletProviderValidationService walletProviderValidationService;

    public WalletProviderConnectionController(WalletProviderValidationService walletProviderValidationService) {
        this.walletProviderValidationService = walletProviderValidationService;
    }

    @PostMapping("/{provider}/test")
    public ProviderConnectionTestResponse testProviderConnection(
            @PathVariable String provider,
            @RequestBody ProviderConnectionTestRequest request
    ) {
        return walletProviderValidationService.test(provider, request);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }
}
