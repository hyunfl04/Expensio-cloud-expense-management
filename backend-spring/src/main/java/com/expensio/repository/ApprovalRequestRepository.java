package com.expensio.repository;

import com.expensio.model.ApprovalRequest;
import com.expensio.model.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, UUID> {
    @EntityGraph(attributePaths = {"expense", "expense.user", "expense.department", "expense.category", "approver"})
    List<ApprovalRequest> findAllByTenantIdOrderBySubmittedAtDesc(UUID tenantId);

    @EntityGraph(attributePaths = {"expense", "expense.user", "expense.department", "expense.category", "approver"})
    List<ApprovalRequest> findAllByTenantIdAndStatusOrderBySubmittedAtDesc(UUID tenantId, ApprovalStatus status);

    @EntityGraph(attributePaths = {"expense", "expense.user", "expense.department", "expense.category", "approver"})
    Optional<ApprovalRequest> findByIdAndTenantId(UUID id, UUID tenantId);
}
