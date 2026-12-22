package com.expensio.dto.auth;

import com.expensio.model.enums.CurrencyCode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterCompanyRequest(
    @NotBlank @Size(min = 2, max = 120) String companyName,
    @NotBlank @Email String companyEmail,
    @Size(min = 6, max = 30) String companyPhone,
    @Size(min = 3, max = 255) String address,
    @Size(max = 40) String taxCode,
    CurrencyCode defaultCurrency,
    @NotBlank @Size(min = 2, max = 100) String fullName,
    @NotBlank @Email String workEmail,
    @NotBlank @Size(min = 8, max = 128) String password
) {}
