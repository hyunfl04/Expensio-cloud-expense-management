package com.expensio.service;

import com.expensio.dto.admin.CreateBudgetRequest;
import com.expensio.dto.admin.DepartmentRequest;
import com.expensio.model.*;
import com.expensio.repository.*;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final TenantRepository tenantRepository;
    private final DepartmentRepository departmentRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final BudgetRepository budgetRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationRepository notificationRepository;

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listDepartments(UUID tenantId) {
        return departmentRepository.findAllByTenantIdOrderByNameAsc(tenantId).stream()
            .map(this::toDeptDto)
            .toList();
    }

    @Transactional
    public Map<String, Object> createDepartment(UUID tenantId, DepartmentRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tenant not found."));
        Department saved = departmentRepository.save(Department.builder()
            .tenant(tenant)
            .name(req.name().trim())
            .managerId(req.managerId())
            .monthlyBudget(req.monthlyBudget() != null ? req.monthlyBudget() : BigDecimal.ZERO)
            .build());
        return toDeptDto(saved);
    }

    @Transactional
    public Map<String, Object> updateDepartment(UUID tenantId, UUID id, DepartmentRequest req) {
        Department dept = departmentRepository.findByIdAndTenantId(id, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found."));
        if (req.name() != null && !req.name().isBlank()) dept.setName(req.name().trim());
        if (req.managerId() != null) dept.setManagerId(req.managerId());
        if (req.monthlyBudget() != null) dept.setMonthlyBudget(req.monthlyBudget());
        return toDeptDto(departmentRepository.save(dept));
    }

    @Transactional
    public void deleteDepartment(UUID tenantId, UUID id) {
        Department dept = departmentRepository.findByIdAndTenantId(id, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found."));
        departmentRepository.delete(dept);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listCategories(UUID tenantId) {
        return categoryRepository.findAllByTenantIdAndIsActiveTrueOrderByNameAsc(tenantId).stream()
            .map(c -> Map.<String, Object>of(
                "id", c.getId(),
                "name", c.getName(),
                "description", c.getDescription() != null ? c.getDescription() : "",
                "isActive", c.getIsActive()
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listBudgets(UUID tenantId) {
        return budgetRepository.findAllByTenantIdOrderByPeriodDescCreatedAtDesc(tenantId).stream()
            .map(this::toBudgetDto)
            .toList();
    }

    @Transactional
    public Map<String, Object> createBudget(UUID tenantId, CreateBudgetRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tenant not found."));
        Department dept = departmentRepository.findByIdAndTenantId(req.departmentId(), tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid department."));
        ExpenseCategory cat = req.categoryId() != null
            ? categoryRepository.findByIdAndTenantIdAndIsActiveTrue(req.categoryId(), tenantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid category."))
            : null;

        Budget saved = budgetRepository.save(Budget.builder()
            .tenant(tenant)
            .department(dept)
            .category(cat)
            .period(req.period())
            .amount(req.amount())
            .build());
        return toBudgetDto(saved);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listAuditLogs(UUID tenantId) {
        return auditLogRepository.findTop100ByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .map(a -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", a.getId());
                m.put("action", a.getAction());
                m.put("entityType", a.getEntityType());
                m.put("entityId", a.getEntityId());
                m.put("actorName", a.getActor().getFullName());
                m.put("actorEmail", a.getActor().getEmail());
                m.put("ipAddress", a.getIpAddress());
                m.put("details", a.getDetails());
                m.put("createdAt", a.getCreatedAt());
                return m;
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listNotifications(UUID tenantId, UUID userId) {
        return notificationRepository.findAllByTenantIdAndUserIdOrderByCreatedAtDesc(tenantId, userId).stream()
            .map(n -> Map.<String, Object>of(
                "id", n.getId(),
                "type", n.getType(),
                "title", n.getTitle(),
                "message", n.getMessage(),
                "isRead", n.getIsRead(),
                "createdAt", n.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public void markNotificationRead(UUID tenantId, UUID userId, UUID notificationId) {
        Notification n = notificationRepository.findByIdAndTenantIdAndUserId(notificationId, tenantId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found."));
        n.setIsRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllNotificationsRead(UUID tenantId, UUID userId) {
        List<Notification> list = notificationRepository.findAllByTenantIdAndUserIdOrderByCreatedAtDesc(tenantId, userId);
        list.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(list);
    }

    private Map<String, Object> toDeptDto(Department d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("name", d.getName());
        m.put("managerId", d.getManagerId());
        m.put("monthlyBudget", d.getMonthlyBudget());
        m.put("isActive", d.getIsActive());
        m.put("createdAt", d.getCreatedAt());
        return m;
    }

    private Map<String, Object> toBudgetDto(Budget b) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", b.getId());
        m.put("departmentId", b.getDepartment().getId());
        m.put("departmentName", b.getDepartment().getName());
        m.put("categoryId", b.getCategory() != null ? b.getCategory().getId() : null);
        m.put("categoryName", b.getCategory() != null ? b.getCategory().getName() : null);
        m.put("period", b.getPeriod());
        m.put("amount", b.getAmount());
        m.put("createdAt", b.getCreatedAt());
        return m;
    }
}
