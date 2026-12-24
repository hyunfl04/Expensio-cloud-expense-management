package com.expensio.repository;

import com.expensio.model.Invoice;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    @EntityGraph(attributePaths = {"expense", "items"})
    List<Invoice> findAllByTenantIdOrderByCreatedAtDesc(UUID tenantId);

    @EntityGraph(attributePaths = {"expense", "items"})
    List<Invoice> findAllByTenantIdAndExpenseUserIdOrderByCreatedAtDesc(UUID tenantId, UUID userId);

    @EntityGraph(attributePaths = {"expense", "items"})
    Optional<Invoice> findByIdAndTenantId(UUID id, UUID tenantId);
}
