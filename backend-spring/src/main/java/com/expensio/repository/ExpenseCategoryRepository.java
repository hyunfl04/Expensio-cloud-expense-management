package com.expensio.repository;

import com.expensio.model.ExpenseCategory;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseCategoryRepository extends JpaRepository<ExpenseCategory, UUID> {
    List<ExpenseCategory> findAllByTenantIdAndIsActiveTrueOrderByNameAsc(UUID tenantId);
    Optional<ExpenseCategory> findByIdAndTenantIdAndIsActiveTrue(UUID id, UUID tenantId);
    Optional<ExpenseCategory> findFirstByTenantIdAndNameIgnoreCaseAndIsActiveTrue(UUID tenantId, String name);
    Optional<ExpenseCategory> findFirstByTenantIdAndIsActiveTrue(UUID tenantId);
}
