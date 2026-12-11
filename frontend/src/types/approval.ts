import type { CurrencyCode } from '@/utils/format';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalTimelineStep {
  id: string;
  step: 'Created' | 'Submitted' | 'Reviewed' | 'Approved' | 'Rejected';
  actor: string;
  timestamp: string;
  comment?: string;
}

export interface ApprovalRequestRecord {
  id: string;
  expenseId: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  expenseTitle: string;
  category: string;
  amount: number;
  currency: CurrencyCode;
  description: string;
  submittedDate: string;
  status: ApprovalStatus;
  rejectionReason?: string;
  invoiceId?: string;
  invoiceFileName?: string;
  timeline: ApprovalTimelineStep[];
}
