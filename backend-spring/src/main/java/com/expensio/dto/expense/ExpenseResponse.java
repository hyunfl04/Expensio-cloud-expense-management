package com.expensio.dto.expense;

import com.expensio.model.enums.CurrencyCode;
import com.expensio.model.enums.ExpenseStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ExpenseResponse(
    UUID id,
    UUID tenantId,
    String title,
    BigDecimal amount,
    CurrencyCode currency,
    String purpose,
    String description,
    ExpenseStatus status,
    LocalDate expenseDate,
    Instant createdAt,
    Instant updatedAt,
    RefSummary user,
    RefSummary department,
    RefSummary category
) {
    public record RefSummary(UUID id, String name, String fullName, String email) {}
}
