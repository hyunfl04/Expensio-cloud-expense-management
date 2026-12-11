import type { CurrencyCode } from '@/utils/format';

export type ExpenseStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'processing';

export type ExpenseCategory =
  | 'Travel'
  | 'Client Meeting'
  | 'Office Supplies'
  | 'Transportation'
  | 'Software & Cloud'
  | 'Equipment';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Travel',
  'Client Meeting',
  'Office Supplies',
  'Transportation',
  'Software & Cloud',
  'Equipment',
];

export const DEPARTMENTS = [
  'Product Engineering',
  'Marketing',
  'Sales',
  'Operations',
  'Finance & Accounting',
];

export interface ExpenseAttachment {
  fileName: string;
  fileSizeBytes: number;
  fileType: string;
  invoiceId?: string;
  previewUrl?: string;
}

export interface ExpenseTimelineEvent {
  id: string;
  step:
    | 'Created'
    | 'Submitted'
    | 'Reviewed'
    | 'Approved'
    | 'Rejected'
    | 'Withdrawn'
    | 'Updated';
  actor: string;
  timestamp: string;
  comment?: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: CurrencyCode;
  expenseDate: string;
  department: string;
  description: string;
  status: ExpenseStatus;
  createdAt: string;
  submittedBy: string;
  rejectionReason?: string;
  attachment?: ExpenseAttachment;
  timeline: ExpenseTimelineEvent[];
}
