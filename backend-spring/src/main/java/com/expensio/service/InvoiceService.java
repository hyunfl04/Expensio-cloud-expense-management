package com.expensio.service;

import com.expensio.dto.invoice.*;
import com.expensio.model.Expense;
import com.expensio.model.Invoice;
import com.expensio.model.InvoiceItem;
import com.expensio.model.enums.OcrStatus;
import com.expensio.model.enums.UserRole;
import com.expensio.model.enums.VerificationStatus;
import com.expensio.repository.ExpenseRepository;
import com.expensio.repository.InvoiceRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private static final int MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
        "application/pdf",
        "image/jpeg",
        "image/png"
    );

    private final InvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;

    @Transactional(readOnly = true)
    public List<InvoiceResponse> listInvoices(UUID tenantId, UUID userId, UserRole role) {
        List<Invoice> invoices = role == UserRole.EMPLOYEE
            ? invoiceRepository.findAllByTenantIdAndExpenseUserIdOrderByCreatedAtDesc(tenantId, userId)
            : invoiceRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);
        return invoices.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UploadUrlResponse generatePresignedUpload(UUID tenantId, UUID userId, UserRole role, UploadUrlRequest req) {
        Expense expense = expenseRepository.findByIdAndTenantId(req.expenseId(), tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (!expense.getUser().getId().equals(userId) && role != UserRole.COMPANY_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot upload invoice for another user expense.");
        }
        if (req.fileSize() > MAX_FILE_SIZE_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invoice file exceeds 10 MB limit.");
        }
        if (!ALLOWED_MIME_TYPES.contains(req.mimeType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported MIME type. Allowed: PDF, JPEG, PNG.");
        }

        String ext = switch (req.mimeType()) {
            case "application/pdf" -> "pdf";
            case "image/png" -> "png";
            default -> "jpg";
        };
        String s3Key = "tenants/" + tenantId + "/invoices/" + UUID.randomUUID() + "." + ext;
        String uploadUrl = "https://expensio-invoices.s3.ap-southeast-1.amazonaws.com/" + s3Key + "?X-Mock-Presigned=true";
        return new UploadUrlResponse(s3Key, uploadUrl, 300);
    }

    @Transactional
    public InvoiceResponse createInvoiceMetadata(UUID tenantId, UUID userId, UserRole role, CreateInvoiceRequest req) {
        Expense expense = expenseRepository.findByIdAndTenantId(req.expenseId(), tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (!expense.getUser().getId().equals(userId) && role != UserRole.COMPANY_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot attach invoice to another user expense.");
        }
        if (!req.s3ObjectKey().startsWith("tenants/" + tenantId + "/invoices/")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid S3 object key scope for this tenant.");
        }

        Invoice saved = invoiceRepository.save(Invoice.builder()
            .tenant(expense.getTenant())
            .expense(expense)
            .s3ObjectKey(req.s3ObjectKey())
            .fileName(req.fileName())
            .fileType(req.fileType())
            .fileSize(req.fileSize() != null ? req.fileSize() : 0)
            .invoiceNumber(req.invoiceNumber())
            .merchant(req.merchant())
            .taxCode(req.taxCode())
            .invoiceDate(req.invoiceDate())
            .subtotal(req.subtotal())
            .tax(req.tax())
            .total(req.total())
            .ocrStatus(OcrStatus.PENDING)
            .verificationStatus(VerificationStatus.NEEDS_REVIEW)
            .build());

        return toResponse(saved);
    }

    @Transactional
    public InvoiceResponse processInvoiceOcr(UUID tenantId, UUID userId, UserRole role, UUID invoiceId) {
        Invoice invoice = invoiceRepository.findByIdAndTenantId(invoiceId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found in this tenant."));
        if (role == UserRole.EMPLOYEE && !invoice.getExpense().getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to this invoice.");
        }

        BigDecimal total = invoice.getExpense().getAmount();
        BigDecimal subtotal = total.divide(BigDecimal.valueOf(1.1), 2, java.math.RoundingMode.HALF_UP);
        BigDecimal tax = total.subtract(subtotal);

        invoice.setOcrStatus(OcrStatus.COMPLETED);
        invoice.setMerchant(invoice.getMerchant() != null ? invoice.getMerchant() : "Expensio Partner Vendor JSC");
        invoice.setInvoiceNumber(invoice.getInvoiceNumber() != null ? invoice.getInvoiceNumber() : "INV-" + System.currentTimeMillis() % 100000);
        invoice.setTaxCode(invoice.getTaxCode() != null ? invoice.getTaxCode() : "0314567890");
        invoice.setInvoiceDate(invoice.getInvoiceDate() != null ? invoice.getInvoiceDate() : LocalDate.now());
        invoice.setSubtotal(subtotal);
        invoice.setTax(tax);
        invoice.setTotal(total);

        invoice.getItems().clear();
        invoice.getItems().add(InvoiceItem.builder()
            .invoice(invoice)
            .description(invoice.getExpense().getTitle())
            .quantity(BigDecimal.ONE)
            .unitPrice(subtotal)
            .lineTotal(subtotal)
            .build());

        return toResponse(invoiceRepository.save(invoice));
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(UUID tenantId, UUID userId, UserRole role, UUID invoiceId) {
        Invoice invoice = invoiceRepository.findByIdAndTenantId(invoiceId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found in this tenant."));
        if (role == UserRole.EMPLOYEE && !invoice.getExpense().getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to this invoice.");
        }
        return toResponse(invoice);
    }

    @Transactional
    public InvoiceResponse updateInvoice(UUID tenantId, UUID userId, UserRole role, UUID invoiceId, UpdateInvoiceRequest req) {
        Invoice invoice = invoiceRepository.findByIdAndTenantId(invoiceId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found in this tenant."));
        if (role == UserRole.EMPLOYEE && !invoice.getExpense().getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to this invoice.");
        }

        if (req.invoiceNumber() != null) invoice.setInvoiceNumber(req.invoiceNumber());
        if (req.merchant() != null) invoice.setMerchant(req.merchant());
        if (req.taxCode() != null) invoice.setTaxCode(req.taxCode());
        if (req.invoiceDate() != null) invoice.setInvoiceDate(req.invoiceDate());
        if (req.subtotal() != null) invoice.setSubtotal(req.subtotal());
        if (req.tax() != null) invoice.setTax(req.tax());
        if (req.total() != null) invoice.setTotal(req.total());
        if (req.verificationStatus() != null) invoice.setVerificationStatus(req.verificationStatus());

        return toResponse(invoiceRepository.save(invoice));
    }

    private InvoiceResponse toResponse(Invoice inv) {
        List<InvoiceResponse.InvoiceItemDto> items = inv.getItems().stream()
            .map(i -> new InvoiceResponse.InvoiceItemDto(i.getId(), i.getDescription(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal()))
            .toList();

        return new InvoiceResponse(
            inv.getId(),
            inv.getTenant().getId(),
            inv.getExpense().getId(),
            inv.getS3ObjectKey(),
            inv.getFileName(),
            inv.getFileType(),
            inv.getFileSize(),
            inv.getInvoiceNumber(),
            inv.getMerchant(),
            inv.getTaxCode(),
            inv.getInvoiceDate(),
            inv.getSubtotal(),
            inv.getTax(),
            inv.getTotal(),
            inv.getOcrStatus(),
            inv.getVerificationStatus(),
            inv.getCreatedAt(),
            items
        );
    }
}
