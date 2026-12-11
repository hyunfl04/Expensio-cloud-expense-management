import { ApprovalStatus, ExpenseStatus, UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';

export async function listApprovals(
  tenantId: string,
  userId: string,
  role: UserRole,
  statusFilter?: ApprovalStatus
) {
  const scopeFilter =
    role === UserRole.MANAGER
      ? {
          OR: [
            { approverId: userId },
            { expense: { department: { managerId: userId } } },
          ],
        }
      : {};

  return prisma.approvalRequest.findMany({
    where: {
      tenantId,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...scopeFilter,
    },
    orderBy: { submittedAt: 'desc' },
    include: {
      expense: {
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          department: { select: { id: true, name: true, managerId: true } },
          category: { select: { id: true, name: true } },
          invoices: { select: { id: true, fileName: true, verificationStatus: true } },
        },
      },
      approver: { select: { id: true, fullName: true } },
      logs: {
        orderBy: { createdAt: 'asc' },
        include: { actor: { select: { id: true, fullName: true } } },
      },
    },
  });
}

export async function getApprovalById(
  tenantId: string,
  userId: string,
  role: UserRole,
  approvalId: string
) {
  const request = await prisma.approvalRequest.findFirst({
    where: { id: approvalId, tenantId },
    include: {
      expense: {
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          department: { select: { id: true, name: true, managerId: true } },
          category: { select: { id: true, name: true } },
          invoices: true,
        },
      },
      approver: { select: { id: true, fullName: true } },
      logs: {
        orderBy: { createdAt: 'asc' },
        include: { actor: { select: { id: true, fullName: true } } },
      },
    },
  });

  if (!request) {
    throw new NotFoundError('Approval request not found in this tenant.');
  }

  if (
    role === UserRole.MANAGER &&
    request.approverId !== userId &&
    request.expense.department.managerId !== userId
  ) {
    throw new ForbiddenError('This approval request is outside your assigned scope.');
  }

  return request;
}

export async function decideApproval(
  tenantId: string,
  actorId: string,
  role: UserRole,
  approvalId: string,
  decision: 'APPROVE' | 'REJECT',
  commentOrReason?: string,
  ipAddress?: string
) {
  const request = await prisma.approvalRequest.findFirst({
    where: { id: approvalId, tenantId },
    include: {
      expense: {
        include: {
          department: true,
          user: { select: { id: true, fullName: true } },
        },
      },
    },
  });

  if (!request) {
    throw new NotFoundError('Approval request not found in this tenant.');
  }

  if (
    role === UserRole.MANAGER &&
    request.approverId !== actorId &&
    request.expense.department.managerId !== actorId
  ) {
    throw new ForbiddenError('Managers can only decide requests in their assigned scope.');
  }

  if (request.expense.userId === actorId) {
    throw new ForbiddenError('You cannot approve or reject your own expense request.');
  }

  if (request.status !== ApprovalStatus.PENDING) {
    throw new BadRequestError(`Request has already been ${request.status}.`);
  }

  if (decision === 'REJECT' && (!commentOrReason || commentOrReason.trim().length < 5)) {
    throw new BadRequestError('Rejection reason is mandatory.');
  }

  const nextApprovalStatus =
    decision === 'APPROVE' ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED;
  const nextExpenseStatus =
    decision === 'APPROVE' ? ExpenseStatus.APPROVED : ExpenseStatus.REJECTED;

  const updated = await prisma.$transaction(async (tx) => {
    const savedReq = await tx.approvalRequest.update({
      where: { id: request.id },
      data: {
        status: nextApprovalStatus,
        approverId: actorId,
        decidedAt: new Date(),
      },
    });

    await tx.expense.update({
      where: { id: request.expenseId },
      data: { status: nextExpenseStatus },
    });

    await tx.approvalLog.create({
      data: {
        approvalRequestId: request.id,
        actorId,
        action: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
        comment: commentOrReason?.trim() ?? null,
      },
    });

    await tx.notification.create({
      data: {
        tenantId,
        userId: request.expense.userId,
        type: decision === 'APPROVE' ? 'expense_approved' : 'expense_rejected',
        title: decision === 'APPROVE' ? 'Expense approved' : 'Expense rejected',
        message:
          decision === 'APPROVE'
            ? `Your expense "${request.expense.title}" was approved.`
            : `Your expense "${request.expense.title}" was rejected: ${commentOrReason}`,
      },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        actorId,
        action: decision,
        entityType: 'APPROVAL_REQUEST',
        entityId: request.id,
        ipAddress,
        details: `${decision} expense ${request.expense.title}${
          commentOrReason ? ` (${commentOrReason})` : ''
        }`,
      },
    });

    return savedReq;
  });

  return updated;
}
