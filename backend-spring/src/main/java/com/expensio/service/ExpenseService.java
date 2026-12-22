package com.expensio.service;

import com.expensio.dto.expense.CreateExpenseRequest;
import com.expensio.dto.expense.ExpenseResponse;
import com.expensio.dto.expense.UpdateExpenseRequest;
import com.expensio.model.*;
import com.expensio.model.enums.ApprovalStatus;
import com.expensio.model.enums.CurrencyCode;
import com.expensio.model.enums.ExpenseStatus;
import com.expensio.model.enums.UserRole;
import com.expensio.repository.*;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final ApprovalRequestRepository approvalRequestRepository;

    @Transactional(readOnly = true)
    public List<ExpenseResponse> listExpenses(UUID tenantId, UUID userId, UserRole role, ExpenseStatus status) {
        List<Expense> items = role == UserRole.EMPLOYEE
            ? expenseRepository.findAllByTenantIdAndUserIdOrderByCreatedAtDesc(tenantId, userId)
            : (status != null
                ? expenseRepository.findAllByTenantIdAndStatusOrderByCreatedAtDesc(tenantId, status)
                : expenseRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId));
        return items.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getExpenseById(UUID tenantId, UUID userId, UserRole role, UUID expenseId) {
        Expense expense = expenseRepository.findByIdAndTenantId(expenseId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (role == UserRole.EMPLOYEE && !expense.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only access your own expense requests.");
        }
        return toResponse(expense);
    }

    @Transactional
    public ExpenseResponse createExpense(UUID tenantId, UUID userId, CreateExpenseRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tenant not found."));
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found."));

        ExpenseCategory category = resolveCategory(tenantId, req.categoryId(), req.category());
        Department department = resolveDepartment(tenantId, req.departmentId(), req.department(), user);
        String purpose = req.purpose() != null && !req.purpose().isBlank()
            ? req.purpose().trim()
            : (req.description() != null && !req.description().isBlank() ? req.description().trim() : req.title().trim());

        Expense saved = expenseRepository.save(Expense.builder()
            .tenant(tenant)
            .user(user)
            .department(department)
            .category(category)
            .title(req.title().trim())
            .amount(req.amount())
            .currency(req.currency() != null ? req.currency() : CurrencyCode.VND)
            .purpose(purpose)
            .status(ExpenseStatus.DRAFT)
            .expenseDate(req.expenseDate())
            .build());

        return toResponse(saved);
    }

    @Transactional
    public ExpenseResponse updateExpense(UUID tenantId, UUID userId, UserRole role, UUID expenseId, UpdateExpenseRequest req) {
        Expense expense = expenseRepository.findByIdAndTenantId(expenseId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (role == UserRole.EMPLOYEE && !expense.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only edit your own expense requests.");
        }
        if (expense.getStatus() != ExpenseStatus.DRAFT && expense.getStatus() != ExpenseStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only DRAFT or REJECTED expenses can be edited.");
        }

        if (req.title() != null && !req.title().isBlank()) expense.setTitle(req.title().trim());
        if (req.amount() != null) expense.setAmount(req.amount());
        if (req.currency() != null) expense.setCurrency(req.currency());
        if (req.expenseDate() != null) expense.setExpenseDate(req.expenseDate());
        if (req.purpose() != null && !req.purpose().isBlank()) {
            expense.setPurpose(req.purpose().trim());
        } else if (req.description() != null && !req.description().isBlank()) {
            expense.setPurpose(req.description().trim());
        }
        if (req.categoryId() != null || (req.category() != null && !req.category().isBlank())) {
            expense.setCategory(resolveCategory(tenantId, req.categoryId(), req.category()));
        }
        if (req.departmentId() != null || (req.department() != null && !req.department().isBlank())) {
            expense.setDepartment(resolveDepartment(tenantId, req.departmentId(), req.department(), expense.getUser()));
        }

        return toResponse(expenseRepository.save(expense));
    }

    @Transactional
    public void deleteExpense(UUID tenantId, UUID userId, UUID expenseId) {
        Expense expense = expenseRepository.findByIdAndTenantId(expenseId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (!expense.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own expense.");
        }
        if (expense.getStatus() != ExpenseStatus.DRAFT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only DRAFT expenses can be deleted.");
        }
        expenseRepository.delete(expense);
    }

    @Transactional
    public ExpenseResponse submitExpense(UUID tenantId, UUID userId, UUID expenseId) {
        Expense expense = expenseRepository.findByIdAndTenantId(expenseId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found in this tenant."));
        if (!expense.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the creator can submit this expense.");
        }
        if (expense.getStatus() != ExpenseStatus.DRAFT && expense.getStatus() != ExpenseStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expense is already submitted or finalized.");
        }

        expense.setStatus(ExpenseStatus.PENDING);
        Expense saved = expenseRepository.save(expense);

        approvalRequestRepository.save(ApprovalRequest.builder()
            .tenant(expense.getTenant())
            .expense(saved)
            .status(ApprovalStatus.PENDING)
            .build());

        return toResponse(saved);
    }

    private ExpenseCategory resolveCategory(UUID tenantId, UUID categoryId, String categoryName) {
        if (categoryId != null) {
            return categoryRepository.findByIdAndTenantIdAndIsActiveTrue(categoryId, tenantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid expense category."));
        }
        if (categoryName != null && !categoryName.isBlank()) {
            return categoryRepository.findFirstByTenantIdAndNameIgnoreCaseAndIsActiveTrue(tenantId, categoryName.trim())
                .orElseGet(() -> categoryRepository.findFirstByTenantIdAndIsActiveTrue(tenantId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No active category found.")));
        }
        return categoryRepository.findFirstByTenantIdAndIsActiveTrue(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category is required."));
    }

    private Department resolveDepartment(UUID tenantId, UUID deptId, String deptName, User user) {
        if (deptId != null) {
            return departmentRepository.findByIdAndTenantId(deptId, tenantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid department."));
        }
        if (deptName != null && !deptName.isBlank()) {
            return departmentRepository.findFirstByTenantIdAndNameIgnoreCase(tenantId, deptName.trim())
                .orElseGet(() -> user.getDepartment() != null ? user.getDepartment()
                    : departmentRepository.findFirstByTenantIdOrderByCreatedAtAsc(tenantId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No department found.")));
        }
        if (user.getDepartment() != null) {
            return user.getDepartment();
        }
        return departmentRepository.findFirstByTenantIdOrderByCreatedAtAsc(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department is required."));
    }

    private ExpenseResponse toResponse(Expense e) {
        return new ExpenseResponse(
            e.getId(),
            e.getTenant().getId(),
            e.getTitle(),
            e.getAmount(),
            e.getCurrency(),
            e.getPurpose(),
            e.getPurpose(),
            e.getStatus(),
            e.getExpenseDate(),
            e.getCreatedAt(),
            e.getUpdatedAt(),
            new ExpenseResponse.RefSummary(e.getUser().getId(), e.getUser().getFullName(), e.getUser().getFullName(), e.getUser().getEmail()),
            new ExpenseResponse.RefSummary(e.getDepartment().getId(), e.getDepartment().getName(), null, null),
            new ExpenseResponse.RefSummary(e.getCategory().getId(), e.getCategory().getName(), null, null)
        );
    }
}
