package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.admin.CreateBudgetRequest;
import com.expensio.dto.admin.DepartmentRequest;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/departments")
    public ApiResponse<List<Map<String, Object>>> listDepartments(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(adminService.listDepartments(principal.tenantId()));
    }

    @PostMapping("/departments")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Map<String, Object>> createDepartment(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody DepartmentRequest request
    ) {
        return ApiResponse.ok(adminService.createDepartment(principal.tenantId(), request));
    }

    @PutMapping("/departments/{id}")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ApiResponse<Map<String, Object>> updateDepartment(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @RequestBody DepartmentRequest request
    ) {
        return ApiResponse.ok(adminService.updateDepartment(principal.tenantId(), id, request));
    }

    @DeleteMapping("/departments/{id}")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ApiResponse<Void> deleteDepartment(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        adminService.deleteDepartment(principal.tenantId(), id);
        return ApiResponse.okMessage("Department deleted.");
    }

    @GetMapping("/categories")
    public ApiResponse<List<Map<String, Object>>> listCategories(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(adminService.listCategories(principal.tenantId()));
    }

    @GetMapping("/budgets")
    @PreAuthorize("hasAnyRole('ACCOUNTANT','COMPANY_ADMIN')")
    public ApiResponse<List<Map<String, Object>>> listBudgets(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(adminService.listBudgets(principal.tenantId()));
    }

    @PostMapping("/budgets")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Map<String, Object>> createBudget(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateBudgetRequest request
    ) {
        return ApiResponse.ok(adminService.createBudget(principal.tenantId(), request));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ApiResponse<List<Map<String, Object>>> listAuditLogs(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(adminService.listAuditLogs(principal.tenantId()));
    }

    @GetMapping("/notifications")
    public ApiResponse<List<Map<String, Object>>> listNotifications(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(adminService.listNotifications(principal.tenantId(), principal.userId()));
    }

    @PatchMapping("/notifications/read-all")
    public ApiResponse<Void> markAllRead(@AuthenticationPrincipal AuthPrincipal principal) {
        adminService.markAllNotificationsRead(principal.tenantId(), principal.userId());
        return ApiResponse.okMessage("All notifications marked as read.");
    }

    @PatchMapping("/notifications/{id}/read")
    public ApiResponse<Void> markRead(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        adminService.markNotificationRead(principal.tenantId(), principal.userId(), id);
        return ApiResponse.okMessage("Notification marked as read.");
    }
}
