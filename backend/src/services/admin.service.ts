import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../utils/errors';
import { recordAuditLog } from './audit.service';

export async function listDepartments(tenantId: string) {
  return prisma.department.findMany({
    where: { tenantId },
    orderBy: { name: 'asc' },
    include: {
      manager: { select: { id: true, fullName: true, email: true } },
      _count: { select: { members: true, expenses: true } },
    },
  });
}

export async function createDepartment(
  tenantId: string,
  actorId: string,
  input: { name: string; managerId?: string | null; monthlyBudget: number; ipAddress?: string }
) {
  if (input.managerId) {
    const manager = await prisma.user.findFirst({
      where: { id: input.managerId, tenantId },
    });
    if (!manager) {
      throw new BadRequestError('Manager does not belong to this tenant.');
    }
  }

  const created = await prisma.department.create({
    data: {
      tenantId,
      name: input.name.trim(),
      managerId: input.managerId ?? null,
      monthlyBudget: input.monthlyBudget,
    },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'CREATE',
    entityType: 'DEPARTMENT',
    entityId: created.id,
    ipAddress: input.ipAddress,
    details: `Created department "${created.name}".`,
  });

  return created;
}

export async function updateDepartment(
  tenantId: string,
  actorId: string,
  departmentId: string,
  input: { name?: string; managerId?: string | null; monthlyBudget?: number; ipAddress?: string }
) {
  const dept = await prisma.department.findFirst({
    where: { id: departmentId, tenantId },
  });
  if (!dept) throw new NotFoundError('Department not found in this tenant.');

  if (input.managerId) {
    const manager = await prisma.user.findFirst({
      where: { id: input.managerId, tenantId },
    });
    if (!manager) {
      throw new BadRequestError('Manager does not belong to this tenant.');
    }
  }

  const updated = await prisma.department.update({
    where: { id: dept.id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.managerId !== undefined ? { managerId: input.managerId } : {}),
      ...(input.monthlyBudget !== undefined
        ? { monthlyBudget: input.monthlyBudget }
        : {}),
    },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'UPDATE',
    entityType: 'DEPARTMENT',
    entityId: updated.id,
    ipAddress: input.ipAddress,
    details: `Updated department "${updated.name}".`,
  });

  return updated;
}

export async function deleteDepartment(
  tenantId: string,
  actorId: string,
  departmentId: string,
  ipAddress?: string
) {
  const dept = await prisma.department.findFirst({
    where: { id: departmentId, tenantId },
    include: { _count: { select: { members: true, expenses: true } } },
  });
  if (!dept) throw new NotFoundError('Department not found in this tenant.');

  if (dept._count.members > 0 || dept._count.expenses > 0) {
    throw new ConflictError(
      'Cannot delete department with assigned employees or existing expense records.'
    );
  }

  await prisma.department.delete({ where: { id: dept.id } });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'DELETE',
    entityType: 'DEPARTMENT',
    entityId: dept.id,
    ipAddress,
    details: `Deleted empty department "${dept.name}".`,
  });

  return { id: dept.id, deleted: true };
}

export async function listCategories(tenantId: string) {
  return prisma.expenseCategory.findMany({
    where: { tenantId, isActive: true },
    orderBy: { name: 'asc' },
  });
}

export async function listBudgets(tenantId: string) {
  return prisma.budget.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
    include: {
      department: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
    },
  });
}

export async function createBudget(
  tenantId: string,
  actorId: string,
  input: {
    departmentId: string;
    categoryId?: string | null;
    period: string;
    amount: number;
    ipAddress?: string;
  }
) {
  const dept = await prisma.department.findFirst({
    where: { id: input.departmentId, tenantId },
  });
  if (!dept) {
    throw new BadRequestError('Invalid departmentId for this tenant.');
  }

  const created = await prisma.budget.create({
    data: {
      tenantId,
      departmentId: input.departmentId,
      categoryId: input.categoryId ?? null,
      period: input.period,
      amount: input.amount,
    },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'CREATE',
    entityType: 'BUDGET',
    entityId: created.id,
    ipAddress: input.ipAddress,
    details: `Created budget for ${dept.name} (${input.period}).`,
  });

  return created;
}

export async function listAuditLogs(tenantId: string) {
  return prisma.auditLog.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      actor: { select: { id: true, fullName: true, email: true, role: true } },
    },
  });
}

export async function listNotifications(tenantId: string, userId: string) {
  return prisma.notification.findMany({
    where: { tenantId, userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function markNotificationRead(
  tenantId: string,
  userId: string,
  notificationId: string
) {
  const notif = await prisma.notification.findFirst({
    where: { id: notificationId, tenantId, userId },
  });
  if (!notif) throw new NotFoundError('Notification not found.');

  return prisma.notification.update({
    where: { id: notif.id },
    data: { isRead: true },
  });
}

export async function markAllNotificationsRead(
  tenantId: string,
  userId: string
) {
  await prisma.notification.updateMany({
    where: { tenantId, userId, isRead: false },
    data: { isRead: true },
  });
  return { updated: true };
}
