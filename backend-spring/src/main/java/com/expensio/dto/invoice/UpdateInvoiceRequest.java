package com.expensio.dto.invoice;

import com.expensio.model.enums.VerificationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UpdateInvoiceRequest(
    String invoiceNumber,
    String merchant,
    String taxCode,
    LocalDate invoiceDate,
    BigDecimal subtotal,
    BigDecimal tax,
    BigDecimal total,
    VerificationStatus verificationStatus
) {}
