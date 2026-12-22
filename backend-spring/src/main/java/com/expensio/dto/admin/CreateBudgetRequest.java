package com.expensio.dto.admin;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;
import java.util.UUID;

public record CreateBudgetRequest(
    @NotNull UUID departmentId,
    UUID categoryId,
    @NotNull @Pattern(regexp = "^\\d{4}-\\d{2}$", message = "Period must follow YYYY-MM format") String period,
    @NotNull @DecimalMin("0.01") BigDecimal amount
) {}
