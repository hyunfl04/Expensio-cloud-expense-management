package com.expensio.repository;

import com.expensio.model.Budget;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    @EntityGraph(attributePaths = {"department", "category"})
    List<Budget> findAllByTenantIdOrderByPeriodDescCreatedAtDesc(UUID tenantId);
}
