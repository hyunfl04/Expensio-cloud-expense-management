package com.expensio.security;

import com.expensio.model.enums.UserRole;
import java.util.UUID;

public record AuthPrincipal(
    UUID userId,
    UUID tenantId,
    UserRole role,
    String email
) {}
