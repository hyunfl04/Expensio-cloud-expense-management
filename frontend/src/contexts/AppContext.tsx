import React, { createContext, useContext, useMemo, useState } from 'react';
import type { CompanyTenant, UserProfile, UserRole } from '@/types';
import type { CurrencyCode } from '@/utils/format';

export type NotificationType =
  | 'expense_approved'
  | 'expense_rejected'
  | 'approval_request'
  | 'ocr_completed'
  | 'ocr_failed'
  | 'budget_warning';

export interface NotificationPreviewItem {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
  link: string;
}

export interface RegisterCompanyPayload {
  companyName: string;
  companyEmail: string;
  fullName: string;
  workEmail: string;
  defaultCurrency?: CurrencyCode;
}

interface AppContextValue {
  user: UserProfile;
  setRole: (role: UserRole) => void;
  companies: CompanyTenant[];
  activeCompany: CompanyTenant;
  setActiveCompanyId: (companyId: string) => void;
  registerCompanyTenant: (payload: RegisterCompanyPayload) => void;
  loginAsDemoEmail: (email: string) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  notifications: NotificationPreviewItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const INITIAL_COMPANIES: CompanyTenant[] = [
  {
    id: 'tenant-1',
    name: 'TechViet Solutions JSC',
    slug: 'techviet-solutions',
    plan: 'Business',
    defaultCurrency: 'VND',
  },
  {
    id: 'tenant-2',
    name: 'Global Cloud Studio',
    slug: 'global-cloud-studio',
    plan: 'Enterprise',
    defaultCurrency: 'USD',
  },
];

const ROLE_PROFILES: Record<UserRole, Omit<UserProfile, 'companyId' | 'companyName'>> = {
  EMPLOYEE: {
    id: 'usr-emp-01',
    fullName: 'Alex Nguyen',
    email: 'alex.nguyen@techviet.vn',
    role: 'EMPLOYEE',
    department: 'Product Engineering',
    avatarInitials: 'AN',
  },
  MANAGER: {
    id: 'usr-mgr-01',
    fullName: 'Sarah Tran',
    email: 'sarah.tran@techviet.vn',
    role: 'MANAGER',
    department: 'Product Engineering',
    avatarInitials: 'ST',
  },
  ACCOUNTANT: {
    id: 'usr-acc-01',
    fullName: 'Minh Le',
    email: 'minh.le@techviet.vn',
    role: 'ACCOUNTANT',
    department: 'Finance & Accounting',
    avatarInitials: 'ML',
  },
  COMPANY_ADMIN: {
    id: 'usr-adm-01',
    fullName: 'Hoang Pham',
    email: 'hoang.pham@techviet.vn',
    role: 'COMPANY_ADMIN',
    department: 'Executive & Operations',
    avatarInitials: 'HP',
  },
};

const INITIAL_NOTIFICATIONS: NotificationPreviewItem[] = [
  {
    id: 'notif-1',
    type: 'expense_approved',
    title: 'Expense approved',
    description: 'EX-0041 (Office Supplies) was approved by Sarah Tran.',
    timestamp: '10m ago',
    unread: true,
    link: '/expenses/EX-0041',
  },
  {
    id: 'notif-2',
    type: 'ocr_completed',
    title: 'Invoice OCR completed',
    description: 'INV-002 extracted via Amazon Textract and marked Needs Review.',
    timestamp: '45m ago',
    unread: true,
    link: '/invoices/INV-002',
  },
  {
    id: 'notif-3',
    type: 'approval_request',
    title: 'New approval request',
    description: 'Alex Nguyen submitted APR-101 (Travel — Hanoi Client Visit).',
    timestamp: '1h ago',
    unread: true,
    link: '/approvals/APR-101',
  },
  {
    id: 'notif-4',
    type: 'expense_rejected',
    title: 'Expense rejected',
    description: 'EX-0043 (Transportation) was rejected: Missing itemized taxi receipt.',
    timestamp: '2h ago',
    unread: false,
    link: '/expenses/EX-0043',
  },
  {
    id: 'notif-5',
    type: 'ocr_failed',
    title: 'Invoice OCR failed',
    description: 'INV-004 (CloudHost VN) could not be parsed automatically.',
    timestamp: '4h ago',
    unread: false,
    link: '/invoices/INV-004',
  },
  {
    id: 'notif-6',
    type: 'budget_warning',
    title: 'Budget threshold warning',
    description: 'Marketing Department reached 75% of monthly budget allocation.',
    timestamp: '1d ago',
    unread: false,
    link: '/budgets',
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('EMPLOYEE');
  const [companies, setCompanies] = useState<CompanyTenant[]>(INITIAL_COMPANIES);
  const [activeCompanyId, setActiveCompanyId] = useState<string>(INITIAL_COMPANIES[0].id);
  const [customAdminProfile, setCustomAdminProfile] = useState<{
    fullName: string;
    email: string;
  } | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('VND');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationPreviewItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const activeCompany = useMemo(
    () =>
      companies.find((company) => company.id === activeCompanyId) ?? companies[0],
    [companies, activeCompanyId]
  );

  const handleCompanyChange = (nextCompanyId: string) => {
    setActiveCompanyId(nextCompanyId);
    const nextCompany = companies.find((c) => c.id === nextCompanyId);
    if (nextCompany) {
      setCurrency(nextCompany.defaultCurrency);
    }
  };

  const registerCompanyTenant = (payload: RegisterCompanyPayload) => {
    const newId = `tenant-${Date.now()}`;
    const slug = payload.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const newTenant: CompanyTenant = {
      id: newId,
      name: payload.companyName.trim(),
      slug: slug || newId,
      plan: 'Business',
      defaultCurrency: payload.defaultCurrency ?? 'VND',
    };

    setCompanies((prev) => [newTenant, ...prev]);
    setActiveCompanyId(newId);
    setCurrency(newTenant.defaultCurrency);
    setCustomAdminProfile({
      fullName: payload.fullName.trim(),
      email: payload.workEmail.trim(),
    });
    setRole('COMPANY_ADMIN');
  };

  const loginAsDemoEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (normalized.includes('manager') || normalized.includes('sarah')) {
      setRole('MANAGER');
    } else if (normalized.includes('accountant') || normalized.includes('minh')) {
      setRole('ACCOUNTANT');
    } else if (normalized.includes('admin') || normalized.includes('hoang')) {
      setRole('COMPANY_ADMIN');
    } else {
      setRole('EMPLOYEE');
    }
  };

  const user = useMemo<UserProfile>(() => {
    const base = ROLE_PROFILES[role];
    const override =
      role === 'COMPANY_ADMIN' && customAdminProfile ? customAdminProfile : null;

    return {
      ...base,
      fullName: override ? override.fullName : base.fullName,
      email: override ? override.email : base.email,
      avatarInitials: override
        ? getInitials(override.fullName)
        : base.avatarInitials,
      companyId: activeCompany.id,
      companyName: activeCompany.name,
    };
  }, [role, activeCompany, customAdminProfile]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const value: AppContextValue = {
    user,
    setRole,
    companies,
    activeCompany,
    setActiveCompanyId: handleCompanyChange,
    registerCompanyTenant,
    loginAsDemoEmail,
    currency,
    setCurrency,
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar: () => setSidebarCollapsed((prev) => !prev),
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
