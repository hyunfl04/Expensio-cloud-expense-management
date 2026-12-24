package com.expensio.controller;

import com.expensio.dto.ApiResponse;
import com.expensio.dto.approval.ApprovalResponse;
import com.expensio.dto.approval.ApproveRequest;
import com.expensio.dto.approval.RejectRequest;
import com.expensio.model.enums.ApprovalStatus;
import com.expensio.security.AuthPrincipal;
import com.expensio.service.ApprovalService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;

    @GetMapping
    public ApiResponse<List<ApprovalResponse>> list(
        @AuthenticationPrincipal AuthPrincipal principal,
        @RequestParam(required = false) ApprovalStatus status
    ) {
        return ApiResponse.ok(approvalService.listApprovals(principal.tenantId(), principal.userId(), principal.role(), status));
    }

    @GetMapping("/pending")
    public ApiResponse<List<ApprovalResponse>> pending(@AuthenticationPrincipal AuthPrincipal principal) {
        return ApiResponse.ok(approvalService.listApprovals(principal.tenantId(), principal.userId(), principal.role(), ApprovalStatus.PENDING));
    }

    @GetMapping("/{id}")
    public ApiResponse<ApprovalResponse> getById(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id
    ) {
        return ApiResponse.ok(approvalService.getApprovalById(principal.tenantId(), principal.userId(), principal.role(), id));
    }

    @PostMapping("/{id}/approve")
    public ApiResponse<ApprovalResponse> approve(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @RequestBody(required = false) ApproveRequest request
    ) {
        String comment = request != null ? request.comment() : null;
        return ApiResponse.ok(approvalService.decideApproval(principal.tenantId(), principal.userId(), principal.role(), id, true, comment));
    }

    @PostMapping("/{id}/reject")
    public ApiResponse<ApprovalResponse> reject(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody RejectRequest request
    ) {
        return ApiResponse.ok(approvalService.decideApproval(principal.tenantId(), principal.userId(), principal.role(), id, false, request.reason()));
    }
}
