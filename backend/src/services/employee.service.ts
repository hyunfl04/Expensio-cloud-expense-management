import type { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../utils/errors';
import { hashPassword } from '../utils/password';
import { recordAuditLog } from './audit.service';

export async function listEmployees(tenantId: string) {
  return prisma.user.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
    },
  });
}

export async function getEmployeeById(tenantId: string, employeeId: string) {
  const user = await prisma.user.findFirst({
    where: { id: employeeId, tenantId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw new NotFoundError('Employee not found in this tenant');
  }
  return user;
}

export async function createEmployee(
  tenantId: string,
  actorId: string,
  input: {
    fullName: string;
    email: string;
    departmentId?: string | null;
    role: UserRole;
    password?: string;
    ipAddress?: string;
  }
) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (existing) {
    throw new ConflictError('An employee with this email already exists.');
  }

  if (input.departmentId) {
    const dept = await prisma.department.findFirst({
      where: { id: input.departmentId, tenantId },
    });
    if (!dept) {
      throw new BadRequestError('Invalid departmentId for this tenant.');
    }
  }

  const passwordHash = await hashPassword(input.password ?? 'Expensio@2026');

  const created = await prisma.user.create({
    data: {
      tenantId,
      departmentId: input.departmentId ?? null,
      fullName: input.fullName.trim(),
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
    },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'CREATE',
    entityType: 'EMPLOYEE',
    entityId: created.id,
    ipAddress: input.ipAddress,
    details: `Created employee ${created.fullName} (${created.email}) with role ${created.role}.`,
  });

  return created;
}

export async function updateEmployee(
  tenantId: string,
  actorId: string,
  employeeId: string,
  input: {
    fullName?: string;
    departmentId?: string | null;
    role?: UserRole;
    isActive?: boolean;
    ipAddress?: string;
  }
) {
  const target = await prisma.user.findFirst({
    where: { id: employeeId, tenantId },
  });
  if (!target) {
    throw new NotFoundError('Employee not found in this tenant');
  }

  if (employeeId === actorId && input.isActive === false) {
    throw new BadRequestError('Administrators cannot deactivate their own account.');
  }

  if (input.departmentId) {
    const dept = await prisma.department.findFirst({
      where: { id: input.departmentId, tenantId },
    });
    if (!dept) {
      throw new BadRequestError('Invalid departmentId for this tenant.');
    }
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: {
      ...(input.fullName !== undefined ? { fullName: input.fullName.trim() } : {}),
      ...(input.departmentId !== undefined
        ? { departmentId: input.departmentId }
        : {}),
      ...(input.role !== undefined ? { role: input.role } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
    },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'UPDATE',
    entityType: 'EMPLOYEE',
    entityId: updated.id,
    ipAddress: input.ipAddress,
    details: `Updated employee ${updated.fullName} (${updated.role}, active=${updated.isActive}).`,
  });

  return updated;
}

export async function deactivateEmployee(
  tenantId: string,
  actorId: string,
  employeeId: string,
  ipAddress?: string
) {
  if (employeeId === actorId) {
    throw new BadRequestError('Administrators cannot deactivate their own account.');
  }

  const target = await prisma.user.findFirst({
    where: { id: employeeId, tenantId },
  });
  if (!target) {
    throw new NotFoundError('Employee not found in this tenant');
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: { isActive: false },
    select: { id: true, fullName: true, email: true, isActive: true },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: 'DEACTIVATE',
    entityType: 'EMPLOYEE',
    entityId: updated.id,
    ipAddress,
    details: `Deactivated employee ${updated.fullName}.`,
  });

  return updated;
}
