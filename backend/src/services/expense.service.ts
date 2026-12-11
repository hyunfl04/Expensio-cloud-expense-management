import {
  ApprovalStatus,
  CurrencyCode,
  ExpenseStatus,
  UserRole,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';
import { recordAuditLog } from './audit.service';

export async function listExpenses(
  tenantId: string,
  userId: string,
  role: UserRole,
  filters: {
    status?: ExpenseStatus;
    categoryId?: string;
    departmentId?: string;
    search?: string;
  }
) {
  const where = {
    tenantId,
    ...(role === UserRole.EMPLOYEE ? { userId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.departmentId && role !== UserRole.EMPLOYEE
      ? { departmentId: filters.departmentId }
      : {}),
    ...(filters.search
      ? {
          OR: [
            { title: { contains: filters.search, mode: 'insensitive' as const } },
            { purpose: { contains: filters.search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  return prisma.expense.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      department: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
      invoices: {
        select: {
          id: true,
          fileName: true,
          ocrStatus: true,
          verificationStatus: true,
        },
      },
    },
  });
}

export async function getExpenseById(
  tenantId: string,
  userId: string,
  role: UserRole,
  expenseId: string
) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, tenantId },
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      department: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
      invoices: { include: { items: true } },
      approvalRequests: {
        orderBy: { submittedAt: 'desc' },
        include: {
          approver: { select: { id: true, fullName: true, email: true } },
          logs: {
            orderBy: { createdAt: 'asc' },
            include: { actor: { select: { id: true, fullName: true } } },
          },
        },
      },
    },
  });

  if (!expense) {
    throw new NotFoundError('Expense not found in this tenant.');
  }

  if (role === UserRole.EMPLOYEE && expense.userId !== userId) {
    throw new ForbiddenError('You can only access your own expense requests.');
  }

  return expense;
}

export async function createExpense(
  tenantId: string,
  userId: string,
  input: {
    title: string;
    categoryId: string;
    departmentId: string;
    amount: number;
    currency: CurrencyCode;
    purpose: string;
    expenseDate: string;
    ipAddress?: string;
  }
) {
  const [category, department] = await Promise.all([
    prisma.expenseCategory.findFirst({
      where: { id: input.categoryId, tenantId, isActive: true },
    }),
    prisma.department.findFirst({
      where: { id: input.departmentId, tenantId },
    }),
  ]);

  if (!category) throw new BadRequestError('Invalid categoryId for this tenant.');
  if (!department) throw new BadRequestError('Invalid departmentId for this tenant.');

  const created = await prisma.expense.create({
    data: {
      tenantId,
      userId,
      departmentId: input.departmentId,
      categoryId: input.categoryId,
      title: input.title.trim(),
      amount: input.amount,
      currency: input.currency,
      purpose: input.purpose.trim(),
      status: ExpenseStatus.DRAFT,
      expenseDate: new Date(input.expenseDate),
    },
    include: {
      department: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
    },
  });

  await recordAuditLog({
    tenantId,
    actorId: userId,
    action: 'CREATE',
    entityType: 'EXPENSE',
    entityId: created.id,
    ipAddress: input.ipAddress,
    details: `Created draft expense "${created.title}" (${created.amount} ${created.currency}).`,
  });

  return created;
}

export async function updateExpense(
  tenantId: string,
  userId: string,
  role: UserRole,
  expenseId: string,
  input: {
    title?: string;
    categoryId?: string;
    departmentId?: string;
    amount?: number;
    currency?: CurrencyCode;
    purpose?: string;
    expenseDate?: string;
    ipAddress?: string;
  }
) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, tenantId },
  });
  if (!expense) throw new NotFoundError('Expense not found in this tenant.');

  if (expense.userId !== userId && role !== UserRole.COMPANY_ADMIN) {
    throw new ForbiddenError('Only the expense owner can modify this request.');
  }

  if (
    expense.status !== ExpenseStatus.DRAFT &&
    expense.status !== ExpenseStatus.REJECTED
  ) {
    throw new BadRequestError(
      `Expenses in status ${expense.status} cannot be edited directly.`
    );
  }

  const updated = await prisma.expense.update({
    where: { id: expense.id },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.departmentId !== undefined
        ? { departmentId: input.departmentId }
        : {}),
      ...(input.amount !== undefined ? { amount: input.amount } : {}),
      ...(input.currency !== undefined ? { currency: input.currency } : {}),
      ...(input.purpose !== undefined ? { purpose: input.purpose.trim() } : {}),
      ...(input.expenseDate !== undefined
        ? { expenseDate: new Date(input.expenseDate) }
        : {}),
    },
  });

  await recordAuditLog({
    tenantId,
    actorId: userId,
    action: 'UPDATE',
    entityType: 'EXPENSE',
    entityId: updated.id,
    ipAddress: input.ipAddress,
    details: `Updated expense "${updated.title}".`,
  });

  return updated;
}

export async function deleteExpense(
  tenantId: string,
  userId: string,
  expenseId: string,
  ipAddress?: string
) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, tenantId },
  });
  if (!expense) throw new NotFoundError('Expense not found in this tenant.');
  if (expense.userId !== userId) {
    throw new ForbiddenError('Only the expense owner can delete a draft.');
  }
  if (expense.status !== ExpenseStatus.DRAFT) {
    throw new BadRequestError('Only DRAFT expenses can be deleted.');
  }

  await prisma.expense.delete({ where: { id: expense.id } });

  await recordAuditLog({
    tenantId,
    actorId: userId,
    action: 'DELETE',
    entityType: 'EXPENSE',
    entityId: expense.id,
    ipAddress,
    details: `Deleted draft expense "${expense.title}".`,
  });

  return { id: expense.id, deleted: true };
}

export async function submitExpense(
  tenantId: string,
  userId: string,
  expenseId: string,
  ipAddress?: string
) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, tenantId },
    include: {
      department: true,
      invoices: true,
      user: { select: { fullName: true } },
    },
  });

  if (!expense) throw new NotFoundError('Expense not found in this tenant.');
  if (expense.userId !== userId) {
    throw new ForbiddenError('Only the expense owner can submit this request.');
  }
  if (
    expense.status !== ExpenseStatus.DRAFT &&
    expense.status !== ExpenseStatus.REJECTED
  ) {
    throw new BadRequestError(
      `Expense cannot be submitted from status ${expense.status}.`
    );
  }

  let approverId = expense.department.managerId;
  // Prevent self-routing if requester is also the department manager
  if (!approverId || approverId === userId) {
    const fallbackAdmin = await prisma.user.findFirst({
      where: {
        tenantId,
        role: { in: [UserRole.COMPANY_ADMIN, UserRole.MANAGER] },
        id: { not: userId },
        isActive: true,
      },
      select: { id: true },
    });
    approverId = fallbackAdmin?.id ?? null;
  }

  const submitted = await prisma.$transaction(async (tx) => {
    const updatedExpense = await tx.expense.update({
      where: { id: expense.id },
      data: { status: ExpenseStatus.PENDING },
    });

    const approvalRequest = await tx.approvalRequest.create({
      data: {
        tenantId,
        expenseId: expense.id,
        approverId,
        status: ApprovalStatus.PENDING,
        logs: {
          create: {
            actorId: userId,
            action: 'SUBMITTED',
            comment: 'Submitted expense for approval.',
          },
        },
      },
    });

    if (approverId) {
      await tx.notification.create({
        data: {
          tenantId,
          userId: approverId,
          type: 'approval_request',
          title: 'New approval request',
          message: `${expense.user.fullName} submitted "${expense.title}" for approval.`,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorId: userId,
        action: 'SUBMIT',
        entityType: 'EXPENSE',
        entityId: expense.id,
        ipAddress,
        details: `Submitted expense "${expense.title}" for approval (Request ${approvalRequest.id}).`,
      },
    });

    return { expense: updatedExpense, approvalRequest };
  });

  return submitted;
}
