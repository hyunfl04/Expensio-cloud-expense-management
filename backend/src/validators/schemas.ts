import { z } from 'zod';
import { CurrencyCode, UserRole } from '@prisma/client';

export const registerCompanySchema = z.object({
  companyName: z.string().min(2).max(120),
  companyEmail: z.string().email(),
  companyPhone: z.string().min(6).max(30).optional(),
  address: z.string().min(3).max(255).optional(),
  taxCode: z.string().max(40).optional(),
  defaultCurrency: z.nativeEnum(CurrencyCode).default(CurrencyCode.VND),
  fullName: z.string().min(2).max(100),
  workEmail: z.string().email(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createEmployeeSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  departmentId: z.string().uuid().optional().nullable(),
  role: z.nativeEnum(UserRole),
  password: z.string().min(8).max(128).optional(),
});

export const updateEmployeeSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  departmentId: z.string().uuid().optional().nullable(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
});

export const departmentSchema = z.object({
  name: z.string().min(2).max(100),
  managerId: z.string().uuid().optional().nullable(),
  monthlyBudget: z.coerce.number().nonnegative().default(0),
});

export const createBudgetSchema = z.object({
  departmentId: z.string().uuid(),
  categoryId: z.string().uuid().optional().nullable(),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must follow YYYY-MM format'),
  amount: z.coerce.number().positive(),
});

export const createExpenseSchema = z.object({
  title: z.string().min(3).max(150),
  categoryId: z.string().uuid(),
  departmentId: z.string().uuid(),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  currency: z.nativeEnum(CurrencyCode).default(CurrencyCode.VND),
  purpose: z.string().min(3).max(1000),
  expenseDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: 'Valid expenseDate is required',
  }),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const uploadUrlSchema = z.object({
  expenseId: z.string().uuid(),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(100),
  fileSize: z.coerce.number().int().positive(),
});

export const createInvoiceSchema = z.object({
  expenseId: z.string().uuid(),
  s3ObjectKey: z.string().min(5).max(512),
  fileName: z.string().min(1).max(255),
  fileType: z.string().min(1).max(100),
  fileSize: z.coerce.number().int().positive(),
  invoiceNumber: z.string().max(100).optional(),
  merchant: z.string().max(150).optional(),
  taxCode: z.string().max(50).optional(),
  invoiceDate: z.string().optional(),
  subtotal: z.coerce.number().nonnegative().optional(),
  tax: z.coerce.number().nonnegative().optional(),
  total: z.coerce.number().nonnegative().optional(),
});

export const updateInvoiceSchema = z.object({
  invoiceNumber: z.string().max(100).optional(),
  merchant: z.string().max(150).optional(),
  taxCode: z.string().max(50).nullable().optional(),
  invoiceDate: z.string().optional(),
  subtotal: z.coerce.number().nonnegative().optional(),
  tax: z.coerce.number().nonnegative().optional(),
  total: z.coerce.number().nonnegative().optional(),
  verify: z.boolean().optional(),
});

export const approveRequestSchema = z.object({
  comment: z.string().max(500).optional(),
});

export const rejectRequestSchema = z.object({
  reason: z.string().min(5, 'Rejection reason is mandatory (min 5 characters)').max(500),
});
