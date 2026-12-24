package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.invoice.*;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.InvoiceService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public ApiResponse<List<InvoiceResponse>> list(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(invoiceService.listInvoices(principal.tenantId(), principal.userId(), principal.role()));
    }

    @PostMapping("/upload-url")
    public ApiResponse<UploadUrlResponse> createUploadUrl(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody UploadUrlRequest request
    ) {
        return ApiResponse.ok(invoiceService.generatePresignedUpload(principal.tenantId(), principal.userId(), principal.role(), request));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<InvoiceResponse> createMetadata(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateInvoiceRequest request
    ) {
        return ApiResponse.ok(invoiceService.createInvoiceMetadata(principal.tenantId(), principal.userId(), principal.role(), request));
    }

    @PostMapping("/{id}/process")
    public ApiResponse<InvoiceResponse> processOcr(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(invoiceService.processInvoiceOcr(principal.tenantId(), principal.userId(), principal.role(), id));
    }

    @GetMapping("/{id}")
    public ApiResponse<InvoiceResponse> getById(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(invoiceService.getInvoiceById(principal.tenantId(), principal.userId(), principal.role(), id));
    }

    @PutMapping("/{id}")
    public ApiResponse<InvoiceResponse> update(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateInvoiceRequest request
    ) {
        return ApiResponse.ok(invoiceService.updateInvoice(principal.tenantId(), principal.userId(), principal.role(), id, request));
    }
}
