import React from 'react';
import { useApp } from '@/contexts/AppContext';
import { AccountantDashboard } from '@/pages/dashboard/AccountantDashboard';
import { AdminDashboard } from '@/pages/dashboard/AdminDashboard';
import { EmployeeDashboard } from '@/pages/dashboard/EmployeeDashboard';
import { ManagerDashboard } from '@/pages/dashboard/ManagerDashboard';

export const DashboardOverviewPage: React.FC = () => {
  const { user } = useApp();

  switch (user.role) {
    case 'MANAGER':
      return <ManagerDashboard />;
    case 'ACCOUNTANT':
      return <AccountantDashboard />;
    case 'COMPANY_ADMIN':
      return <AdminDashboard />;
    case 'EMPLOYEE':
    default:
      return <EmployeeDashboard />;
  }
};
