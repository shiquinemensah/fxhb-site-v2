package com.fxhb.fxhb_backend.user;

import com.fxhb.fxhb_backend.security.AccessGuard;
import com.fxhb.fxhb_backend.security.AuthenticatedUser;
import com.fxhb.fxhb_backend.user.dto.KycReviewRequest;
import com.fxhb.fxhb_backend.user.dto.KycSubmissionRequest;
import com.fxhb.fxhb_backend.user.dto.UpdatePasswordRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateSecurityRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateSubscriptionRequest;
import com.fxhb.fxhb_backend.user.dto.UpdateUserRequest;
import com.fxhb.fxhb_backend.user.dto.UserResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;
    private final AccessGuard accessGuard;

    public UserController(UserService userService, AccessGuard accessGuard) {
        this.userService = userService;
        this.accessGuard = accessGuard;
    }

    @GetMapping("/{id}")
    public UserResponse getUser(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID id) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        return userService.getUser(id);
    }

    @PatchMapping("/{id}")
    public UserResponse updateUser(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody UpdateUserRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        return userService.updateUser(id, request);
    }

    @PatchMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updatePassword(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody UpdatePasswordRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        userService.updatePassword(id, request);
    }

    @PatchMapping("/{id}/subscription")
    public UserResponse updateSubscription(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody UpdateSubscriptionRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        return userService.updateSubscription(id, request);
    }

    @PatchMapping("/{id}/kyc")
    public UserResponse submitKyc(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody KycSubmissionRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        return userService.submitKyc(id, request);
    }

    @PatchMapping("/{id}/kyc/review")
    public UserResponse reviewKyc(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody KycReviewRequest request
    ) {
        accessGuard.requireOwner(currentUser);
        return userService.reviewKyc(id, request, currentUser.userId());
    }

    @PatchMapping("/{id}/security")
    public UserResponse updateSecurity(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestBody UpdateSecurityRequest request
    ) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        return userService.updateSecurity(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@AuthenticationPrincipal AuthenticatedUser currentUser, @PathVariable UUID id) {
        accessGuard.requireSelfOrOwner(currentUser, id);
        userService.deleteUser(id);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }
}
