package com.expensio.dto.admin;

import com.expensio.model.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateEmployeeRequest(
    @NotBlank @Size(min = 2, max = 100) String fullName,
    @NotBlank @Email String email,
    UUID departmentId,
    @NotNull UserRole role,
    @Size(min = 8, max = 128) String password
) {}
