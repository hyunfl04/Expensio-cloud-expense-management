package com.expensio.repository;

import com.expensio.model.AuditLog;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    @EntityGraph(attributePaths = {"actor"})
    List<AuditLog> findTop100ByTenantIdOrderByCreatedAtDesc(UUID tenantId);
}
