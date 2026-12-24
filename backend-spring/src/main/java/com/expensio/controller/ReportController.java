package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.model.enums.ExpenseStatus;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.ReportService;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/summary")
    public ApiResponse<Map<String, Object>> summary(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) UUID departmentId,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        return ApiResponse.ok(reportService.getSummary(principal.tenantId(), from, to, departmentId, categoryId, status));
    }

    @GetMapping("/monthly")
    public ApiResponse<List<Map<String, Object>>> monthly(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) UUID departmentId,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        return ApiResponse.ok(reportService.getMonthly(principal.tenantId(), from, to, departmentId, categoryId, status));
    }

    @GetMapping("/departments")
    public ApiResponse<List<Map<String, Object>>> departments(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) UUID departmentId,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        return ApiResponse.ok(reportService.getDepartments(principal.tenantId(), from, to, departmentId, categoryId, status));
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) UUID departmentId,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        byte[] bytes = reportService.generateExcel(principal.tenantId(), from, to, departmentId, categoryId, status);
        String filename = "expensio-report-" + LocalDate.now() + ".xlsx";
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
            .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
            .body(bytes);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) UUID departmentId,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        byte[] bytes = reportService.generatePdf(principal.tenantId(), from, to, departmentId, categoryId, status);
        String filename = "expensio-report-" + LocalDate.now() + ".pdf";
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
            .contentType(MediaType.APPLICATION_PDF)
            .body(bytes);
    }
}
