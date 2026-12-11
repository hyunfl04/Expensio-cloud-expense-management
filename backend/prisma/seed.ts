import { PrismaClient, UserRole, ExpenseStatus, OcrStatus, VerificationStatus, ApprovalStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.tenant.findUnique({
    where: { slug: 'techviet-solutions' },
  });

  if (existing) {
    console.log('Seed data already exists for techviet-solutions.');
    return;
  }

  const passwordHash = await bcrypt.hash('Expensio@2026', 10);

  const tenant = await prisma.tenant.create({
    data: {
      name: 'TechViet Solutions JSC',
      slug: 'techviet-solutions',
      email: 'finance@techviet.vn',
      phone: '+84 28 3822 1234',
      address: 'District 1, Ho Chi Minh City',
      taxCode: '0312345678',
      plan: 'Business',
      defaultCurrency: 'VND',
    },
  });

  const admin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      fullName: 'Hoang Pham',
      email: 'hoang.pham@techviet.vn',
      passwordHash,
      role: UserRole.COMPANY_ADMIN,
    },
  });

  const manager = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      fullName: 'Sarah Tran',
      email: 'sarah.tran@techviet.vn',
      passwordHash,
      role: UserRole.MANAGER,
    },
  });

  const accountant = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      fullName: 'Minh Le',
      email: 'minh.le@techviet.vn',
      passwordHash,
      role: UserRole.ACCOUNTANT,
    },
  });

  const engDept = await prisma.department.create({
    data: {
      tenantId: tenant.id,
      name: 'Product Engineering',
      managerId: manager.id,
      monthlyBudget: 130000000,
    },
  });

  const mktDept = await prisma.department.create({
    data: {
      tenantId: tenant.id,
      name: 'Marketing',
      managerId: admin.id,
      monthlyBudget: 102000000,
    },
  });

  const employee = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      departmentId: engDept.id,
      fullName: 'Alex Nguyen',
      email: 'alex.nguyen@techviet.vn',
      passwordHash,
      role: UserRole.EMPLOYEE,
    },
  });

  await prisma.user.update({
    where: { id: manager.id },
    data: { departmentId: engDept.id },
  });

  const categories = await Promise.all(
    [
      'Travel',
      'Client Meeting',
      'Office Supplies',
      'Transportation',
      'Software & Cloud',
      'Equipment',
    ].map((name) =>
      prisma.expenseCategory.create({
        data: { tenantId: tenant.id, name },
      })
    )
  );

  const officeCat = categories.find((c) => c.name === 'Office Supplies')!;
  const travelCat = categories.find((c) => c.name === 'Travel')!;

  const approvedExp = await prisma.expense.create({
    data: {
      tenantId: tenant.id,
      userId: employee.id,
      departmentId: engDept.id,
      categoryId: officeCat.id,
      title: 'Office Supplies — Keyboards & Stationery',
      amount: 3060000,
      currency: 'VND',
      purpose: 'Onboarding workstations for 3 new developers.',
      status: ExpenseStatus.APPROVED,
      expenseDate: new Date('2026-12-05'),
    },
  });

  const inv = await prisma.invoice.create({
    data: {
      tenantId: tenant.id,
      expenseId: approvedExp.id,
      s3ObjectKey: `tenants/${tenant.id}/invoices/seed-inv-001.pdf`,
      fileName: 'INV-001-abc-store.pdf',
      fileType: 'application/pdf',
      fileSize: 428190,
      invoiceNumber: 'INV-2026-001',
      merchant: 'ABC Store',
      taxCode: '0314567890',
      invoiceDate: new Date('2026-12-05'),
      subtotal: 2800000,
      tax: 260000,
      total: 3060000,
      ocrStatus: OcrStatus.COMPLETED,
      verificationStatus: VerificationStatus.VERIFIED,
    },
  });

  await prisma.invoiceItem.create({
    data: {
      invoiceId: inv.id,
      description: 'Keychron K2 Wireless Mechanical Keyboard',
      quantity: 2,
      unitPrice: 1400000,
      lineTotal: 2800000,
    },
  });

  const pendingExp = await prisma.expense.create({
    data: {
      tenantId: tenant.id,
      userId: employee.id,
      departmentId: engDept.id,
      categoryId: travelCat.id,
      title: 'Travel — Hanoi Client Visit',
      amount: 11475000,
      currency: 'VND',
      purpose: '2-day enterprise deployment kickoff in Hanoi.',
      status: ExpenseStatus.PENDING,
      expenseDate: new Date('2026-12-06'),
    },
  });

  await prisma.approvalRequest.create({
    data: {
      tenantId: tenant.id,
      expenseId: pendingExp.id,
      approverId: manager.id,
      status: ApprovalStatus.PENDING,
      logs: {
        create: {
          actorId: employee.id,
          action: 'SUBMITTED',
          comment: 'Submitted for manager approval.',
        },
      },
    },
  });

  await prisma.budget.create({
    data: {
      tenantId: tenant.id,
      departmentId: mktDept.id,
      period: '2026-12',
      amount: 102000000,
    },
  });

  await prisma.notification.create({
    data: {
      tenantId: tenant.id,
      userId: manager.id,
      type: 'approval_request',
      title: 'New approval request',
      message: 'Alex Nguyen submitted Travel — Hanoi Client Visit for approval.',
    },
  });

  await prisma.auditLog.create({
    data: {
      tenantId: tenant.id,
      actorId: accountant.id,
      action: 'VERIFY',
      entityType: 'INVOICE',
      entityId: inv.id,
      details: 'Verified INV-2026-001 during initial tenant setup.',
    },
  });

  console.log('Seed completed for TechViet Solutions JSC.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
