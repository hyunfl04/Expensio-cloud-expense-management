package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.expense.CreateExpenseRequest;
import com.expensio.dto.expense.ExpenseResponse;
import com.expensio.dto.expense.UpdateExpenseRequest;
import com.expensio.model.enums.ExpenseStatus;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.ExpenseService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ApiResponse<List<ExpenseResponse>> list(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) ExpenseStatus status
    ) {
        return ApiResponse.ok(expenseService.listExpenses(principal.tenantId(), principal.userId(), principal.role(), status));
    }

    @GetMapping("/{id}")
    public ApiResponse<ExpenseResponse> getById(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(expenseService.getExpenseById(principal.tenantId(), principal.userId(), principal.role(), id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ExpenseResponse> create(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateExpenseRequest request
    ) {
        return ApiResponse.ok(expenseService.createExpense(principal.tenantId(), principal.userId(), request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ExpenseResponse> update(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateExpenseRequest request
    ) {
        return ApiResponse.ok(expenseService.updateExpense(principal.tenantId(), principal.userId(), principal.role(), id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        expenseService.deleteExpense(principal.tenantId(), principal.userId(), id);
        return ApiResponse.okMessage("Expense deleted.");
    }

    @PostMapping("/{id}/submit")
    public ApiResponse<ExpenseResponse> submit(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(expenseService.submitExpense(principal.tenantId(), principal.userId(), id));
    }
}
