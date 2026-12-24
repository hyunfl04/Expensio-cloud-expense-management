package com.expensio.dto.expense;

import com.expensio.model.enums.CurrencyCode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateExpenseRequest(
    @NotBlank @Size(min = 3, max = 150) String title,
    UUID categoryId,
    String category,
    UUID departmentId,
    String department,
    @NotNull @DecimalMin("0.01") BigDecimal amount,
    CurrencyCode currency,
    String purpose,
    String description,
    @NotNull LocalDate expenseDate
) {}
