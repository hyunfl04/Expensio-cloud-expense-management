package com.expensio.dto.admin;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

public record DepartmentRequest(
    @NotBlank @Size(min = 2, max = 100) String name,
    UUID managerId,
    @DecimalMin("0") BigDecimal monthlyBudget
) {}
