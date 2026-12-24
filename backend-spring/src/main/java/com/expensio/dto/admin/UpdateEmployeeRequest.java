package com.expensio.dto.admin;

import com.expensio.model.enums.UserRole;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateEmployeeRequest(
    @Size(min = 2, max = 100) String fullName,
    UUID departmentId,
    UserRole role,
    Boolean isActive
) {}
