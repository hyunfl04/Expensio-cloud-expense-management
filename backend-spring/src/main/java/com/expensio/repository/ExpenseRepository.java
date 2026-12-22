package com.expensio.repository;

import com.expensio.model.Expense;
import com.expensio.model.enums.ExpenseStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    @EntityGraph(attributePaths = {"user", "department", "category"})
    List<Expense> findAllByTenantIdOrderByCreatedAtDesc(UUID tenantId);

    @EntityGraph(attributePaths = {"user", "department", "category"})
    List<Expense> findAllByTenantIdAndUserIdOrderByCreatedAtDesc(UUID tenantId, UUID userId);

    @EntityGraph(attributePaths = {"user", "department", "category"})
    List<Expense> findAllByTenantIdAndStatusOrderByCreatedAtDesc(UUID tenantId, ExpenseStatus status);

    @EntityGraph(attributePaths = {"user", "department", "category"})
    Optional<Expense> findByIdAndTenantId(UUID id, UUID tenantId);
}
