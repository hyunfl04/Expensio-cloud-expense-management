import type { BusinessStatus } from '@/types';

export interface MonthlyTrendPoint {
  month: string;
  vnd: number;
  usd: number;
}

export interface CategorySlice {
  name: string;
  vnd: number;
  usd: number;
  color: string;
}

export interface DepartmentSpendPoint {
  department: string;
  vnd: number;
  usd: number;
  budgetVnd: number;
  budgetUsd: number;
}

export const EMPLOYEE_TREND_DATA: MonthlyTrendPoint[] = [
  { month: 'Jul', vnd: 5400000, usd: 212 },
  { month: 'Aug', vnd: 7100000, usd: 278 },
  { month: 'Sep', vnd: 6200000, usd: 243 },
  { month: 'Oct', vnd: 9800000, usd: 384 },
  { month: 'Nov', vnd: 8450000, usd: 331 },
  { month: 'Dec', vnd: 8730000, usd: 342 },
];

export const EMPLOYEE_CATEGORY_DATA: CategorySlice[] = [
  { name: 'Travel', vnd: 18500000, usd: 725, color: '#2563EB' },
  { name: 'Client Meeting', vnd: 11200000, usd: 439, color: '#163A63' },
  { name: 'Office Supplies', vnd: 9180000, usd: 360, color: '#0EA5E9' },
  { name: 'Transportation', vnd: 6800000, usd: 266, color: '#16A36A' },
];

export const EMPLOYEE_RECENT_EXPENSES = [
  {
    id: 'EX-0041',
    title: 'Office Supplies',
    category: 'Office Supplies',
    date: '2026-12-05',
    vnd: 3060000,
    usd: 120,
    status: 'approved' as BusinessStatus,
  },
  {
    id: 'EX-0042',
    title: 'Client Meeting',
    category: 'Client Meeting',
    date: '2026-12-06',
    vnd: 2167500,
    usd: 85,
    status: 'pending' as BusinessStatus,
  },
  {
    id: 'EX-0043',
    title: 'Transportation',
    category: 'Transportation',
    date: '2026-12-07',
    vnd: 1147500,
    usd: 45,
    status: 'rejected' as BusinessStatus,
  },
  {
    id: 'EX-0044',
    title: 'Cloud Test Environment',
    category: 'Software & Cloud',
    date: '2026-12-08',
    vnd: 3825000,
    usd: 150,
    status: 'processing' as BusinessStatus,
  },
];

export const MANAGER_APPROVAL_QUEUE = [
  {
    id: 'APR-101',
    employee: 'Alex Nguyen',
    department: 'Engineering',
    expense: 'Travel — Hanoi Client Visit',
    vnd: 11475000,
    usd: 450,
    date: '2026-12-05',
  },
  {
    id: 'APR-102',
    employee: 'Sarah Vo',
    department: 'Engineering',
    expense: 'Equipment — USB-C Dock & Monitor Arm',
    vnd: 8160000,
    usd: 320,
    date: '2026-12-06',
  },
  {
    id: 'APR-103',
    employee: 'John Tran',
    department: 'Product',
    expense: 'Meeting — Q4 Planning Workshop',
    vnd: 3825000,
    usd: 150,
    date: '2026-12-07',
  },
];

export const MANAGER_RECENT_DECISIONS = [
  {
    id: 'APR-098',
    employee: 'Linh Pham',
    expense: 'AWS Certification Exam Voucher',
    vnd: 3825000,
    usd: 150,
    status: 'approved' as BusinessStatus,
    note: 'Approved within L&D budget',
    decidedAt: '2026-12-04',
  },
  {
    id: 'APR-097',
    employee: 'Alex Nguyen',
    expense: 'Transportation — Airport Express',
    vnd: 1147500,
    usd: 45,
    status: 'rejected' as BusinessStatus,
    note: 'Missing itemized receipt attachment',
    decidedAt: '2026-12-04',
  },
  {
    id: 'APR-096',
    employee: 'David Bui',
    expense: 'Client Dinner — District 1',
    vnd: 4845000,
    usd: 190,
    status: 'approved' as BusinessStatus,
    note: 'Verified with enterprise sales lead',
    decidedAt: '2026-12-03',
  },
];

export const DEPARTMENT_SPENDING_DATA: DepartmentSpendPoint[] = [
  { department: 'Engineering', vnd: 92450000, usd: 3625, budgetVnd: 130000000, budgetUsd: 5100 },
  { department: 'Marketing', vnd: 76500000, usd: 3000, budgetVnd: 102000000, budgetUsd: 4000 },
  { department: 'Sales', vnd: 61200000, usd: 2400, budgetVnd: 95000000, budgetUsd: 3725 },
  { department: 'Operations', vnd: 35700000, usd: 1400, budgetVnd: 65000000, budgetUsd: 2550 },
  { department: 'Finance', vnd: 18650000, usd: 731, budgetVnd: 45000000, budgetUsd: 1765 },
];

export const COMPANY_TREND_DATA: MonthlyTrendPoint[] = [
  { month: 'Jul', vnd: 195000000, usd: 7647 },
  { month: 'Aug', vnd: 224000000, usd: 8784 },
  { month: 'Sep', vnd: 210000000, usd: 8235 },
  { month: 'Oct', vnd: 256000000, usd: 10039 },
  { month: 'Nov', vnd: 268000000, usd: 10510 },
  { month: 'Dec', vnd: 284500000, usd: 11156 },
];

export const ACCOUNTANT_RECENT_INVOICES = [
  {
    id: 'INV-001',
    vendor: 'ABC Store',
    date: '2026-12-05',
    vnd: 6375000,
    usd: 250,
    ocrStatus: 'verified' as BusinessStatus,
  },
  {
    id: 'INV-002',
    vendor: 'XYZ Corp',
    date: '2026-12-06',
    vnd: 11475000,
    usd: 450,
    ocrStatus: 'needs_review' as BusinessStatus,
  },
  {
    id: 'INV-003',
    vendor: 'Office Mart',
    date: '2026-12-07',
    vnd: 3060000,
    usd: 120,
    ocrStatus: 'processing' as BusinessStatus,
  },
  {
    id: 'INV-004',
    vendor: 'CloudHost VN',
    date: '2026-12-08',
    vnd: 4590000,
    usd: 180,
    ocrStatus: 'failed' as BusinessStatus,
  },
];

export const INVOICE_PROCESSING_BREAKDOWN = [
  { label: 'Successfully Processed', count: 121, total: 148, color: '#16A36A' },
  { label: 'Needs Review', count: 11, total: 148, color: '#F59E0B' },
  { label: 'Processing', count: 12, total: 148, color: '#0EA5E9' },
  { label: 'Failed', count: 4, total: 148, color: '#DC5252' },
];
