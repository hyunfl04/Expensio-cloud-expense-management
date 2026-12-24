package com.expensio.repository;

import com.expensio.model.ApprovalLog;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApprovalLogRepository extends JpaRepository<ApprovalLog, UUID> {
    @EntityGraph(attributePaths = {"actor"})
    List<ApprovalLog> findAllByApprovalRequestIdOrderByCreatedAtAsc(UUID approvalRequestId);
}
