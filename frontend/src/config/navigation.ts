import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Receipt,
  FileText,
  CheckSquare,
  BarChart3,
  Users,
  Building2,
  Wallet,
  Settings,
  ClipboardList,
  Palette,
} from 'lucide-react';
import type { UserRole } from '@/types';

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
  badgeCount?: number;
}

export interface NavGroupConfig {
  id: string;
  label: string;
  items: NavItemConfig[];
}

export const SIDEBAR_NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: ['EMPLOYEE', 'MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN'],
      },
      {
        id: 'design-system',
        label: 'Design System',
        path: '/design-system',
        icon: Palette,
        roles: ['EMPLOYEE', 'MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN'],
      },
    ],
  },
  {
    id: 'workspace',
    label: 'WORKSPACE',
    items: [
      {
        id: 'expenses',
        label: 'My Expenses',
        path: '/expenses',
        icon: Receipt,
        roles: ['EMPLOYEE', 'MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN'],
      },
      {
        id: 'invoices',
        label: 'Invoices',
        path: '/invoices',
        icon: FileText,
        roles: ['EMPLOYEE', 'ACCOUNTANT', 'COMPANY_ADMIN'],
      },
      {
        id: 'approvals',
        label: 'Approvals',
        path: '/approvals',
        icon: CheckSquare,
        roles: ['MANAGER', 'COMPANY_ADMIN'],
        badgeCount: 3,
      },
      {
        id: 'reports',
        label: 'Reports',
        path: '/reports',
        icon: BarChart3,
        roles: ['MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN'],
      },
    ],
  },
  {
    id: 'management',
    label: 'MANAGEMENT',
    items: [
      {
        id: 'employees',
        label: 'Employees',
        path: '/employees',
        icon: Users,
        roles: ['COMPANY_ADMIN'],
      },
      {
        id: 'departments',
        label: 'Departments',
        path: '/departments',
        icon: Building2,
        roles: ['COMPANY_ADMIN'],
      },
      {
        id: 'budgets',
        label: 'Budgets',
        path: '/budgets',
        icon: Wallet,
        roles: ['ACCOUNTANT', 'COMPANY_ADMIN'],
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        path: '/audit-logs',
        icon: ClipboardList,
        roles: ['COMPANY_ADMIN'],
      },
      {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        roles: ['COMPANY_ADMIN'],
      },
    ],
  },
];

export const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/design-system': 'Design System',
  '/expenses': 'My Expenses',
  '/expenses/create': 'Create Expense',
  '/invoices': 'Invoices',
  '/approvals': 'Approvals',
  '/reports': 'Reports & Analytics',
  '/employees': 'Employees',
  '/departments': 'Departments',
  '/budgets': 'Budgets',
  '/audit-logs': 'Audit Logs',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/profile': 'My Profile',
};
