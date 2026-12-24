package com.expensio.dto.invoice;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateInvoiceRequest(
    @NotNull UUID expenseId,
    @NotBlank String s3ObjectKey,
    @NotBlank String fileName,
    @NotBlank String fileType,
    Integer fileSize,
    String invoiceNumber,
    String merchant,
    String taxCode,
    LocalDate invoiceDate,
    BigDecimal subtotal,
    BigDecimal tax,
    BigDecimal total
) {}
