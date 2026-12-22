package com.expensio.repository;

import com.expensio.model.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = {"tenant", "department"})
    Optional<User> findByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = {"tenant", "department"})
    Optional<User> findByIdAndTenantId(UUID id, UUID tenantId);

    @EntityGraph(attributePaths = {"department"})
    List<User> findAllByTenantIdOrderByCreatedAtDesc(UUID tenantId);
}
