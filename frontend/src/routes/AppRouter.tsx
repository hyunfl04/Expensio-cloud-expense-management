import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { CardSkeleton, HttpStatusView, TableSkeleton } from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UserRole } from '@/types';

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterCompanyPage = lazy(() =>
  import('@/pages/auth/RegisterCompanyPage').then((m) => ({
    default: m.RegisterCompanyPage,
  }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/auth/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const DashboardOverviewPage = lazy(() =>
  import('@/pages/DashboardOverviewPage').then((m) => ({
    default: m.DashboardOverviewPage,
  }))
);
const DesignSystemPage = lazy(() =>
  import('@/pages/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  }))
);
const ExpenseListPage = lazy(() =>
  import('@/pages/expenses/ExpenseListPage').then((m) => ({
    default: m.ExpenseListPage,
  }))
);
const CreateExpensePage = lazy(() =>
  import('@/pages/expenses/CreateExpensePage').then((m) => ({
    default: m.CreateExpensePage,
  }))
);
const ExpenseDetailPage = lazy(() =>
  import('@/pages/expenses/ExpenseDetailPage').then((m) => ({
    default: m.ExpenseDetailPage,
  }))
);
const InvoiceListPage = lazy(() =>
  import('@/pages/invoices/InvoiceListPage').then((m) => ({
    default: m.InvoiceListPage,
  }))
);
const InvoiceDetailPage = lazy(() =>
  import('@/pages/invoices/InvoiceDetailPage').then((m) => ({
    default: m.InvoiceDetailPage,
  }))
);
const ApprovalListPage = lazy(() =>
  import('@/pages/approvals/ApprovalListPage').then((m) => ({
    default: m.ApprovalListPage,
  }))
);
const ApprovalDetailPage = lazy(() =>
  import('@/pages/approvals/ApprovalDetailPage').then((m) => ({
    default: m.ApprovalDetailPage,
  }))
);
const ReportsPage = lazy(() =>
  import('@/pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const EmployeesPage = lazy(() =>
  import('@/pages/admin/EmployeesPage').then((m) => ({
    default: m.EmployeesPage,
  }))
);
const DepartmentsPage = lazy(() =>
  import('@/pages/admin/DepartmentsPage').then((m) => ({
    default: m.DepartmentsPage,
  }))
);
const BudgetsPage = lazy(() =>
  import('@/pages/admin/BudgetsPage').then((m) => ({ default: m.BudgetsPage }))
);
const AuditLogsPage = lazy(() =>
  import('@/pages/admin/AuditLogsPage').then((m) => ({
    default: m.AuditLogsPage,
  }))
);
const SettingsPage = lazy(() =>
  import('@/pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const NotificationsPage = lazy(() =>
  import('@/pages/shared/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const ProfilePage = lazy(() =>
  import('@/pages/shared/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="mx-auto max-w-[1440px] p-6 space-y-6">
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
    <TableSkeleton rows={5} columns={5} />
  </div>
);

const ForbiddenScreen: React.FC = () => {
  const navigate = useNavigate();
  return (
    <HttpStatusView
      code={403}
      title="Access Restricted"
      description="Your current role does not have permission to view this module. Switch roles in the topbar preview or contact your Company Admin."
      onBackHome={() => navigate('/dashboard')}
    />
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAuthLoading } = useApp();
  if (isAuthLoading) {
    return <RouteLoadingFallback />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const RoleGuard: React.FC<{
  allowedRoles: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user } = useApp();
  if (!allowedRoles.includes(user.role)) {
    return <ForbiddenScreen />;
  }
  return <>{children}</>;
};

const NotFoundScreen: React.FC = () => {
  const navigate = useNavigate();
  return (
    <HttpStatusView
      code={404}
      title="Page Not Found"
      description="The page you are looking for does not exist or has been moved."
      onBackHome={() => navigate('/dashboard')}
    />
  );
};

export const AppRouter: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Public Landing & Auth Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterCompanyPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Private Dashboard Routes (DashboardLayout) */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardOverviewPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />

          <Route path="/expenses" element={<ExpenseListPage />} />
          <Route path="/expenses/create" element={<CreateExpensePage />} />
          <Route path="/expenses/:id" element={<ExpenseDetailPage />} />
          <Route path="/expenses/:id/edit" element={<CreateExpensePage />} />

          <Route
            path="/invoices"
            element={
              <RoleGuard allowedRoles={['EMPLOYEE', 'ACCOUNTANT', 'COMPANY_ADMIN']}>
                <InvoiceListPage />
              </RoleGuard>
            }
          />
          <Route
            path="/invoices/:id"
            element={
              <RoleGuard allowedRoles={['EMPLOYEE', 'ACCOUNTANT', 'COMPANY_ADMIN']}>
                <InvoiceDetailPage />
              </RoleGuard>
            }
          />

          <Route
            path="/approvals"
            element={
              <RoleGuard allowedRoles={['MANAGER', 'COMPANY_ADMIN']}>
                <ApprovalListPage />
              </RoleGuard>
            }
          />
          <Route
            path="/approvals/:id"
            element={
              <RoleGuard allowedRoles={['MANAGER', 'COMPANY_ADMIN']}>
                <ApprovalDetailPage />
              </RoleGuard>
            }
          />

          <Route
            path="/reports"
            element={
              <RoleGuard allowedRoles={['MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN']}>
                <ReportsPage />
              </RoleGuard>
            }
          />

          <Route
            path="/employees"
            element={
              <RoleGuard allowedRoles={['COMPANY_ADMIN']}>
                <EmployeesPage />
              </RoleGuard>
            }
          />
          <Route
            path="/departments"
            element={
              <RoleGuard allowedRoles={['COMPANY_ADMIN']}>
                <DepartmentsPage />
              </RoleGuard>
            }
          />
          <Route
            path="/budgets"
            element={
              <RoleGuard allowedRoles={['ACCOUNTANT', 'COMPANY_ADMIN']}>
                <BudgetsPage />
              </RoleGuard>
            }
          />
          <Route
            path="/audit-logs"
            element={
              <RoleGuard allowedRoles={['COMPANY_ADMIN']}>
                <AuditLogsPage />
              </RoleGuard>
            }
          />
          <Route
            path="/settings"
            element={
              <RoleGuard allowedRoles={['COMPANY_ADMIN']}>
                <SettingsPage />
              </RoleGuard>
            }
          />

          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/403" element={<ForbiddenScreen />} />

          <Route path="*" element={<NotFoundScreen />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);
