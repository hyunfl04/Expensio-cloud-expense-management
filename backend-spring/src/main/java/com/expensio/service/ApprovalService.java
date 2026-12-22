package com.expensio.service;

import com.expensio.dto.approval.ApprovalResponse;
import com.expensio.model.ApprovalLog;
import com.expensio.model.ApprovalRequest;
import com.expensio.model.Expense;
import com.expensio.model.User;
import com.expensio.model.enums.ApprovalStatus;
import com.expensio.model.enums.ExpenseStatus;
import com.expensio.model.enums.UserRole;
import com.expensio.repository.ApprovalLogRepository;
import com.expensio.repository.ApprovalRequestRepository;
import com.expensio.repository.ExpenseRepository;
import com.expensio.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRequestRepository approvalRequestRepository;
    private final ApprovalLogRepository approvalLogRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ApprovalResponse> listApprovals(UUID tenantId, UUID userId, UserRole role, ApprovalStatus status) {
        List<ApprovalRequest> requests = status != null
            ? approvalRequestRepository.findAllByTenantIdAndStatusOrderBySubmittedAtDesc(tenantId, status)
            : approvalRequestRepository.findAllByTenantIdOrderBySubmittedAtDesc(tenantId);

        if (role == UserRole.EMPLOYEE) {
            requests = requests.stream()
                .filter(r -> r.getExpense().getUser().getId().equals(userId))
                .toList();
        }
        return requests.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ApprovalResponse getApprovalById(UUID tenantId, UUID userId, UserRole role, UUID approvalId) {
        ApprovalRequest req = approvalRequestRepository.findByIdAndTenantId(approvalId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Approval request not found."));
        if (role == UserRole.EMPLOYEE && !req.getExpense().getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to this approval request.");
        }
        return toResponse(req);
    }

    @Transactional
    public ApprovalResponse decideApproval(
        UUID tenantId,
        UUID actorId,
        UserRole role,
        UUID approvalId,
        boolean approve,
        String commentOrReason
    ) {
        if (role != UserRole.MANAGER && role != UserRole.COMPANY_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Manager or Company Admin can decide approvals.");
        }

        ApprovalRequest req = approvalRequestRepository.findByIdAndTenantId(approvalId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Approval request not found."));
        if (req.getStatus() != ApprovalStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Approval request has already been decided.");
        }

        User actor = userRepository.findByIdAndTenantId(actorId, tenantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Actor user not found."));

        Instant now = Instant.now();
        req.setStatus(approve ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED);
        req.setApprover(actor);
        req.setDecidedAt(now);
        approvalRequestRepository.save(req);

        Expense expense = req.getExpense();
        expense.setStatus(approve ? ExpenseStatus.APPROVED : ExpenseStatus.REJECTED);
        expenseRepository.save(expense);

        approvalLogRepository.save(ApprovalLog.builder()
            .approvalRequest(req)
            .actor(actor)
            .action(approve ? "APPROVED" : "REJECTED")
            .comment(commentOrReason)
            .build());

        return toResponse(req);
    }

    private ApprovalResponse toResponse(ApprovalRequest req) {
        Expense exp = req.getExpense();
        List<ApprovalResponse.ApprovalLogDto> logs = approvalLogRepository
            .findAllByApprovalRequestIdOrderByCreatedAtAsc(req.getId())
            .stream()
            .map(l -> new ApprovalResponse.ApprovalLogDto(
                l.getId(),
                l.getAction(),
                l.getComment(),
                l.getActor().getFullName(),
                l.getCreatedAt()
            ))
            .toList();

        return new ApprovalResponse(
            req.getId(),
            exp.getId(),
            exp.getUser().getFullName(),
            exp.getUser().getEmail(),
            exp.getDepartment().getName(),
            exp.getTitle(),
            exp.getCategory().getName(),
            exp.getAmount(),
            exp.getCurrency(),
            req.getStatus().name().toLowerCase(),
            req.getSubmittedAt(),
            req.getDecidedAt(),
            req.getApprover() != null ? req.getApprover().getFullName() : null,
            logs
        );
    }
}
