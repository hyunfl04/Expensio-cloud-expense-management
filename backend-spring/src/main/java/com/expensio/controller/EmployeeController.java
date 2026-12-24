package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.admin.CreateEmployeeRequest;
import com.expensio.dto.admin.UpdateEmployeeRequest;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.EmployeeService;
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
@RequestMapping("/api/employees")
@PreAuthorize("hasRole('COMPANY_ADMIN')")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> list(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(employeeService.listEmployees(principal.tenantId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> getById(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(employeeService.getEmployee(principal.tenantId(), id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Map<String, Object>> create(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateEmployeeRequest request
    ) {
        return ApiResponse.ok(employeeService.createEmployee(principal.tenantId(), request));
    }

    @PutMapping("/{id}")
    public ApiResponse<Map<String, Object>> update(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateEmployeeRequest request
    ) {
        return ApiResponse.ok(employeeService.updateEmployee(principal.tenantId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deactivate(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        employeeService.deactivateEmployee(principal.tenantId(), id);
        return ApiResponse.okMessage("Employee deactivated.");
    }
}
