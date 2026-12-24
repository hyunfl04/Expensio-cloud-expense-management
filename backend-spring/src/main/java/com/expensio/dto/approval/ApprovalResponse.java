package com.expensio.dto.approval;

import com.expensio.model.enums.ApprovalStatus;
import com.expensio.model.enums.CurrencyCode;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ApprovalResponse(
    UUID id,
    UUID expenseId,
    String employeeName,
    String employeeEmail,
    String department,
    String expenseTitle,
    String category,
    BigDecimal amount,
    CurrencyCode currency,
    String status,
    Instant submittedAt,
    Instant decidedAt,
    String approverName,
    List<ApprovalLogDto> logs
) {
    public record ApprovalLogDto(
        UUID id,
        String action,
        String comment,
        String actorName,
        Instant createdAt
    ) {}
}
