package com.expensio.dto.approval;

import jakarta.validation.constraints.NotBlank;

public record RejectRequest(@NotBlank String reason) {}
