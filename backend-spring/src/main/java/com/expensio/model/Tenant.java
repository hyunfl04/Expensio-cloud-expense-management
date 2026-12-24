package com.expensio.model;

import com.expensio.model.enums.CurrencyCode;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Entity
@Table(name = "tenants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    private String email;
    private String phone;
    private String address;

    @Column(name = "tax_code")
    private String taxCode;

    @Builder.Default
    @Column(nullable = false)
    private String plan = "Business";

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "default_currency", nullable = false)
    private CurrencyCode defaultCurrency = CurrencyCode.VND;

    @Builder.Default
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
