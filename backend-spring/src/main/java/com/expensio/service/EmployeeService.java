package com.expensio.service;

import com.expensio.dto.admin.CreateEmployeeRequest;
import com.expensio.dto.admin.UpdateEmployeeRequest;
import com.expensio.model.Department;
import com.expensio.model.Tenant;
import com.expensio.model.User;
import com.expensio.repository.DepartmentRepository;
import com.expensio.repository.TenantRepository;
import com.expensio.repository.UserRepository;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listEmployees(UUID tenantId) {
        return userRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getEmployee(UUID tenantId, UUID id) {
        User user = userRepository.findByIdAndTenantId(id, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
        return toDto(user);
    }

    @Transactional
    public Map<String, Object> createEmployee(UUID tenantId, CreateEmployeeRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tenant not found."));
        Department dept = req.departmentId() != null
            ? departmentRepository.findByIdAndTenantId(req.departmentId(), tenantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid department."))
            : null;

        String rawPassword = (req.password() != null && !req.password().isBlank()) ? req.password() : "Expensio@123";
        User saved = userRepository.save(User.builder()
            .tenant(tenant)
            .department(dept)
            .fullName(req.fullName().trim())
            .email(email)
            .passwordHash(passwordEncoder.encode(rawPassword))
            .role(req.role())
            .isActive(true)
            .build());

        return toDto(saved);
    }

    @Transactional
    public Map<String, Object> updateEmployee(UUID tenantId, UUID id, UpdateEmployeeRequest req) {
        User user = userRepository.findByIdAndTenantId(id, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.role() != null) user.setRole(req.role());
        if (req.isActive() != null) user.setIsActive(req.isActive());
        if (req.departmentId() != null) {
            Department dept = departmentRepository.findByIdAndTenantId(req.departmentId(), tenantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid department."));
            user.setDepartment(dept);
        }
        return toDto(userRepository.save(user));
    }

    @Transactional
    public void deactivateEmployee(UUID tenantId, UUID id) {
        User user = userRepository.findByIdAndTenantId(id, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
        user.setIsActive(false);
        userRepository.save(user);
    }

    private Map<String, Object> toDto(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("fullName", u.getFullName());
        map.put("email", u.getEmail());
        map.put("role", u.getRole());
        map.put("isActive", u.getIsActive());
        map.put("departmentId", u.getDepartment() != null ? u.getDepartment().getId() : null);
        map.put("departmentName", u.getDepartment() != null ? u.getDepartment().getName() : null);
        map.put("createdAt", u.getCreatedAt() != null ? u.getCreatedAt() : Instant.now());
        return map;
    }
}
