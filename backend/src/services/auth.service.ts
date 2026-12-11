import { CurrencyCode, UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import { signAccessToken } from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';
import { recordAuditLog } from './audit.service';

const DEFAULT_CATEGORIES = [
  'Travel',
  'Client Meeting',
  'Office Supplies',
  'Transportation',
  'Software & Cloud',
  'Equipment',
];

export async function registerCompany(input: {
  companyName: string;
  companyEmail: string;
  companyPhone?: string;
  address?: string;
  taxCode?: string;
  defaultCurrency: CurrencyCode;
  fullName: string;
  workEmail: string;
  password: string;
  ipAddress?: string;
}) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.workEmail.toLowerCase() },
  });
  if (existingUser) {
    throw new ConflictError('An account with this work email already exists.');
  }

  const baseSlug = input.companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${baseSlug || 'company'}-${Date.now().toString(36)}`;
  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name: input.companyName.trim(),
        slug,
        email: input.companyEmail.toLowerCase(),
        phone: input.companyPhone,
        address: input.address,
        taxCode: input.taxCode,
        defaultCurrency: input.defaultCurrency,
      },
    });

    const defaultDepartment = await tx.department.create({
      data: {
        tenantId: tenant.id,
        name: 'Executive & Operations',
      },
    });

    const adminUser = await tx.user.create({
      data: {
        tenantId: tenant.id,
        departmentId: defaultDepartment.id,
        fullName: input.fullName.trim(),
        email: input.workEmail.toLowerCase(),
        passwordHash,
        role: UserRole.COMPANY_ADMIN,
      },
    });

    await tx.department.update({
      where: { id: defaultDepartment.id },
      data: { managerId: adminUser.id },
    });

    await tx.expenseCategory.createMany({
      data: DEFAULT_CATEGORIES.map((name) => ({
        tenantId: tenant.id,
        name,
      })),
    });

    return { tenant, adminUser };
  });

  await recordAuditLog({
    tenantId: result.tenant.id,
    actorId: result.adminUser.id,
    action: 'REGISTER_COMPANY',
    entityType: 'TENANT',
    entityId: result.tenant.id,
    ipAddress: input.ipAddress,
    details: `Registered tenant "${result.tenant.name}" with initial Company Admin.`,
  });

  const accessToken = signAccessToken({
    sub: result.adminUser.id,
    tenantId: result.tenant.id,
    role: result.adminUser.role,
    email: result.adminUser.email,
  });

  return {
    accessToken,
    user: {
      id: result.adminUser.id,
      tenantId: result.tenant.id,
      companyName: result.tenant.name,
      fullName: result.adminUser.fullName,
      email: result.adminUser.email,
      role: result.adminUser.role,
    },
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    include: {
      tenant: { select: { id: true, name: true, defaultCurrency: true } },
      department: { select: { id: true, name: true } },
    },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  const passwordValid = await comparePassword(input.password, user.passwordHash);
  if (!passwordValid) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  const accessToken = signAccessToken({
    sub: user.id,
    tenantId: user.tenantId,
    role: user.role,
    email: user.email,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      tenantId: user.tenantId,
      companyName: user.tenant.name,
      defaultCurrency: user.tenant.defaultCurrency,
      departmentId: user.departmentId,
      departmentName: user.department?.name ?? null,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
  };
}

export async function getCurrentUser(userId: string, tenantId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, tenantId },
    select: {
      id: true,
      tenantId: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      tenant: { select: { id: true, name: true, slug: true, plan: true, defaultCurrency: true } },
      department: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw new UnauthorizedError('Authenticated user not found.');
  }
  return user;
}
