package com.expensio.dto.auth;

import com.expensio.model.enums.CurrencyCode;
import com.expensio.model.enums.UserRole;
import java.util.UUID;

public record AuthResponse(
    String accessToken,
    AuthUserDto user
) {
    public record AuthUserDto(
        UUID id,
        UUID tenantId,
        String companyName,
        CurrencyCode defaultCurrency,
        UUID departmentId,
        String departmentName,
        String fullName,
        String email,
        UserRole role
    ) {}
}
