package com.expensio.repository;

import com.expensio.model.Department;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    List<Department> findAllByTenantIdOrderByNameAsc(UUID tenantId);
    Optional<Department> findByIdAndTenantId(UUID id, UUID tenantId);
    Optional<Department> findFirstByTenantIdAndNameIgnoreCase(UUID tenantId, String name);
    Optional<Department> findFirstByTenantIdOrderByCreatedAtAsc(UUID tenantId);
}
