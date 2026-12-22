package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.auth.AuthResponse;
import com.expensio.dto.auth.LoginRequest;
import com.expensio.dto.auth.RegisterCompanyRequest;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register-company")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AuthResponse> registerCompany(@Valid @RequestBody RegisterCompanyRequest request) {
        return ApiResponse.ok(authService.registerCompany(request));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout() {
        return ApiResponse.okMessage("Signed out successfully. Discard access token on client.");
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse.AuthUserDto> me(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(authService.getCurrentUser(principal.userId(), principal.tenantId()));
    }
}
