package com.expensio.service;

import com.expensio.dto.auth.AuthResponse;
import com.expensio.dto.auth.LoginRequest;
import com.expensio.dto.auth.RegisterCompanyRequest;
import com.expensio.model.Department;
import com.expensio.model.ExpenseCategory;
import com.expensio.model.Tenant;
import com.expensio.model.User;
import com.expensio.model.enums.CurrencyCode;
import com.expensio.model.enums.UserRole;
import com.expensio.repository.DepartmentRepository;
import com.expensio.repository.ExpenseCategoryRepository;
import com.expensio.repository.TenantRepository;
import com.expensio.repository.UserRepository;
import com.expensio.security.JwtService;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final List<String> DEFAULT_CATEGORIES = List.of(
        "Travel",
        "Client Meeting",
        "Office Supplies",
        "Transportation",
        "Software & Cloud",
        "Equipment"
    );

    private final TenantRepository tenantRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final ExpenseCategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse registerCompany(RegisterCompanyRequest req) {
        String workEmail = req.workEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(workEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this work email already exists.");
        }

        String baseSlug = req.companyName().trim().toLowerCase()
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
        String slug = (baseSlug.isEmpty() ? "company" : baseSlug) + "-" + Long.toString(System.currentTimeMillis(), 36);
        CurrencyCode currency = req.defaultCurrency() != null ? req.defaultCurrency() : CurrencyCode.VND;

        Tenant tenant = tenantRepository.save(Tenant.builder()
            .name(req.companyName().trim())
            .slug(slug)
            .email(req.companyEmail().trim().toLowerCase())
            .phone(req.companyPhone())
            .address(req.address())
            .taxCode(req.taxCode())
            .defaultCurrency(currency)
            .build());

        Department defaultDept = departmentRepository.save(Department.builder()
            .tenant(tenant)
            .name("Executive & Operations")
            .build());

        User adminUser = userRepository.save(User.builder()
            .tenant(tenant)
            .department(defaultDept)
            .fullName(req.fullName().trim())
            .email(workEmail)
            .passwordHash(passwordEncoder.encode(req.password()))
            .role(UserRole.COMPANY_ADMIN)
            .build());

        defaultDept.setManagerId(adminUser.getId());
        departmentRepository.save(defaultDept);

        List<ExpenseCategory> categories = DEFAULT_CATEGORIES.stream()
            .map(name -> ExpenseCategory.builder().tenant(tenant).name(name).build())
            .toList();
        categoryRepository.saveAll(categories);

        String token = jwtService.generateToken(adminUser.getId(), tenant.getId(), adminUser.getRole(), adminUser.getEmail());
        return new AuthResponse(token, toUserDto(adminUser, tenant, defaultDept));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
            .filter(User::getIsActive)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getId(), user.getTenant().getId(), user.getRole(), user.getEmail());
        return new AuthResponse(token, toUserDto(user, user.getTenant(), user.getDepartment()));
    }

    @Transactional(readOnly = true)
    public AuthResponse.AuthUserDto getCurrentUser(UUID userId, UUID tenantId) {
        User user = userRepository.findByIdAndTenantId(userId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
        return toUserDto(user, user.getTenant(), user.getDepartment());
    }

    private AuthResponse.AuthUserDto toUserDto(User user, Tenant tenant, Department dept) {
        return new AuthResponse.AuthUserDto(
            user.getId(),
            tenant.getId(),
            tenant.getName(),
            tenant.getDefaultCurrency(),
            dept != null ? dept.getId() : null,
            dept != null ? dept.getName() : null,
            user.getFullName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
