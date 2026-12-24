package com.expensio.dto.invoice;

public record UploadUrlResponse(
    String s3ObjectKey,
    String uploadUrl,
    int expiresInSeconds
) {}
