import { ExpenseStatus } from '@prisma/client';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { prisma } from '../config/prisma';

export interface ReportFilterParams {
  from?: string;
  to?: string;
  departmentId?: string;
  categoryId?: string;
  status?: ExpenseStatus;
}

function buildExpenseWhere(tenantId: string, filters: ReportFilterParams) {
  return {
    tenantId,
    ...(filters.departmentId ? { departmentId: filters.departmentId } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.from || filters.to
      ? {
          expenseDate: {
            ...(filters.from ? { gte: new Date(filters.from) } : {}),
            ...(filters.to ? { lte: new Date(filters.to) } : {}),
          },
        }
      : {}),
  };
}

export async function getReportSummary(
  tenantId: string,
  filters: ReportFilterParams
) {
  const expenses = await prisma.expense.findMany({
    where: buildExpenseWhere(tenantId, filters),
    select: { amount: true, status: true },
  });

  let totalAmount = 0;
  let approvedAmount = 0;
  let pendingAmount = 0;
  let rejectedAmount = 0;

  for (const exp of expenses) {
    const val = Number(exp.amount);
    totalAmount += val;
    if (exp.status === ExpenseStatus.APPROVED) approvedAmount += val;
    if (
      exp.status === ExpenseStatus.PENDING ||
      exp.status === ExpenseStatus.PROCESSING
    ) {
      pendingAmount += val;
    }
    if (exp.status === ExpenseStatus.REJECTED) rejectedAmount += val;
  }

  return {
    count: expenses.length,
    totalAmount,
    approvedAmount,
    pendingAmount,
    rejectedAmount,
  };
}

export async function getMonthlyReport(
  tenantId: string,
  filters: ReportFilterParams
) {
  const expenses = await prisma.expense.findMany({
    where: buildExpenseWhere(tenantId, filters),
    select: { amount: true, expenseDate: true },
    orderBy: { expenseDate: 'asc' },
  });

  const byMonth = new Map<string, number>();
  for (const exp of expenses) {
    const key = exp.expenseDate.toISOString().slice(0, 7); // YYYY-MM
    byMonth.set(key, (byMonth.get(key) ?? 0) + Number(exp.amount));
  }

  return Array.from(byMonth.entries()).map(([month, total]) => ({
    month,
    total,
  }));
}

export async function getDepartmentReport(
  tenantId: string,
  filters: ReportFilterParams
) {
  const expenses = await prisma.expense.findMany({
    where: buildExpenseWhere(tenantId, filters),
    include: { department: { select: { id: true, name: true, monthlyBudget: true } } },
  });

  const grouped = new Map<
    string,
    { departmentId: string; departmentName: string; total: number; budget: number }
  >();

  for (const exp of expenses) {
    const current = grouped.get(exp.departmentId) ?? {
      departmentId: exp.departmentId,
      departmentName: exp.department.name,
      total: 0,
      budget: Number(exp.department.monthlyBudget),
    };
    current.total += Number(exp.amount);
    grouped.set(exp.departmentId, current);
  }

  return Array.from(grouped.values());
}

export async function generateExcelReport(
  tenantId: string,
  filters: ReportFilterParams
): Promise<Buffer> {
  const expenses = await prisma.expense.findMany({
    where: buildExpenseWhere(tenantId, filters),
    orderBy: { expenseDate: 'desc' },
    include: {
      user: { select: { fullName: true } },
      department: { select: { name: true } },
      category: { select: { name: true } },
    },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Expensio Cloud Expense Management';
  const sheet = workbook.addWorksheet('Expense Report');

  sheet.columns = [
    { header: 'Expense ID', key: 'id', width: 38 },
    { header: 'Title', key: 'title', width: 32 },
    { header: 'Employee', key: 'employee', width: 22 },
    { header: 'Department', key: 'department', width: 22 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Amount', key: 'amount', width: 16 },
    { header: 'Currency', key: 'currency', width: 10 },
    { header: 'Status', key: 'status', width: 14 },
  ];

  for (const exp of expenses) {
    sheet.addRow({
      id: exp.id,
      title: exp.title,
      employee: exp.user.fullName,
      department: exp.department.name,
      category: exp.category.name,
      date: exp.expenseDate.toISOString().slice(0, 10),
      amount: Number(exp.amount),
      currency: exp.currency,
      status: exp.status,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function generatePdfReport(
  tenantId: string,
  filters: ReportFilterParams
): Promise<Buffer> {
  const [tenant, expenses, summary] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: tenantId }, select: { name: true } }),
    prisma.expense.findMany({
      where: buildExpenseWhere(tenantId, filters),
      orderBy: { expenseDate: 'desc' },
      include: {
        user: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    }),
    getReportSummary(tenantId, filters),
  ]);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text(`Expensio Financial Report — ${tenant?.name ?? ''}`);
    doc.moveDown(0.5);
    doc
      .fontSize(10)
      .fillColor('#64748B')
      .text(`Generated: ${new Date().toISOString()} | Records: ${summary.count}`);
    doc.moveDown();

    doc
      .fillColor('#172B4D')
      .fontSize(12)
      .text(
        `Total: ${summary.totalAmount.toLocaleString()} | Approved: ${summary.approvedAmount.toLocaleString()} | Pending: ${summary.pendingAmount.toLocaleString()}`
      );
    doc.moveDown();

    for (const exp of expenses) {
      doc
        .fontSize(10)
        .text(
          `${exp.expenseDate.toISOString().slice(0, 10)} | ${exp.title} | ${exp.department.name} | ${exp.user.fullName} | ${Number(exp.amount).toLocaleString()} ${exp.currency} | ${exp.status}`
        );
    }

    doc.end();
  });
}
