import type { CurrencyCode } from '@/utils/format';

export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'ACCOUNTANT' | 'COMPANY_ADMIN';

export type BusinessStatus =
  | 'approved'
  | 'pending'
  | 'rejected'
  | 'processing'
  | 'draft'
  | 'verified'
  | 'needs_review'
  | 'failed';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  companyId: string;
  companyName: string;
  avatarInitials: string;
}

export interface CompanyTenant {
  id: string;
  name: string;
  slug: string;
  plan: 'Starter' | 'Business' | 'Enterprise';
  defaultCurrency: CurrencyCode;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
  ACCOUNTANT: 'Accountant',
  COMPANY_ADMIN: 'Company Admin',
};
