package com.expensio.dto.invoice;

import com.expensio.model.enums.OcrStatus;
import com.expensio.model.enums.VerificationStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record InvoiceResponse(
    UUID id,
    UUID tenantId,
    UUID expenseId,
    String s3ObjectKey,
    String fileName,
    String fileType,
    Integer fileSize,
    String invoiceNumber,
    String merchant,
    String taxCode,
    LocalDate invoiceDate,
    BigDecimal subtotal,
    BigDecimal tax,
    BigDecimal total,
    OcrStatus ocrStatus,
    VerificationStatus verificationStatus,
    Instant createdAt,
    List<InvoiceItemDto> items
) {
    public record InvoiceItemDto(
        UUID id,
        String description,
        BigDecimal quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
    ) {}
}
