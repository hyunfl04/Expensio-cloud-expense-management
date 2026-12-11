import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  Plus,
  Receipt,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import {
  CategoryDonutChart,
  SpendingTrendChart,
} from '@/components/dashboard/DashboardCharts';
import { StatCard } from '@/components/dashboard/StatCard';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import {
  EMPLOYEE_CATEGORY_DATA,
  EMPLOYEE_RECENT_EXPENSES,
  EMPLOYEE_TREND_DATA,
} from '@/data/dashboardMockData';
import { formatCurrency, formatDate } from '@/utils/format';

export const EmployeeDashboard: React.FC = () => {
  const { user, currency } = useApp();
  const firstName = user.fullName.split(' ')[0];

  const pickAmount = (vnd: number, usd: number) =>
    formatCurrency(currency === 'VND' ? vnd : usd, currency);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good morning, ${firstName}!`}
        subtitle="Here's an overview of your expenses."
        primaryAction={
          <Link to="/expenses/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              Create Expense
            </Button>
          </Link>
        }
      />

      {/* Statistics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Expenses"
          value={pickAmount(45680000, 1791)}
          subtitle="12 requests submitted"
          icon={<Receipt className="h-5 w-5" />}
          iconTone="primary"
          motionDelay={0}
        />
        <StatCard
          label="Approved"
          value={pickAmount(33330000, 1307)}
          subtitle="8 requests approved"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconTone="success"
          motionDelay={0.05}
        />
        <StatCard
          label="Pending"
          value={pickAmount(11202500, 439)}
          subtitle="3 awaiting manager review"
          icon={<Clock className="h-5 w-5" />}
          iconTone="warning"
          motionDelay={0.1}
        />
        <StatCard
          label="Rejected"
          value={pickAmount(1147500, 45)}
          subtitle="1 requires resubmission"
          icon={<XCircle className="h-5 w-5" />}
          iconTone="danger"
          motionDelay={0.15}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>My Spending Trend</CardTitle>
              <CardDescription>
                Monthly personal expense totals over the last 6 months.
              </CardDescription>
            </div>
          </CardHeader>
          <SpendingTrendChart data={EMPLOYEE_TREND_DATA} currency={currency} />
        </Card>

        <Card className="lg:col-span-5 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>Expense by Category</CardTitle>
              <CardDescription>Distribution across expense types.</CardDescription>
            </div>
          </CardHeader>
          <CategoryDonutChart data={EMPLOYEE_CATEGORY_DATA} currency={currency} />
        </Card>
      </div>

      {/* Recent Expenses + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Recent Expenses</CardTitle>
              <CardDescription>
                Your latest expense claims and approval statuses.
              </CardDescription>
            </div>
            <Link
              to="/expenses"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          {/* Desktop / Tablet Table */}
          <div className="hidden sm:block">
            <TableContainer className="border-0">
              <Table>
                <TableHeader>
                  <TableRow className="h-11 hover:bg-transparent">
                    <TableHead>Expense</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {EMPLOYEE_RECENT_EXPENSES.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Link
                          to={`/expenses/${item.id}`}
                          className="font-semibold text-[#172B4D] hover:text-[#2563EB]"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[12px] text-[#64748B]">{item.id}</p>
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatDate(item.date)}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {pickAmount(item.vnd, item.usd)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 sm:hidden">
            {EMPLOYEE_RECENT_EXPENSES.map((item) => (
              <Link
                key={item.id}
                to={`/expenses/${item.id}`}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3.5 hover:bg-[#F8FAFC]"
              >
                <div>
                  <p className="text-[14px] font-semibold text-[#172B4D]">
                    {item.title}
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    {formatDate(item.date)} · {item.id}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[14px] font-bold text-[#172B4D]">
                    {pickAmount(item.vnd, item.usd)}
                  </p>
                  <StatusBadge status={item.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common tasks to manage your reimbursements.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-3">
            <Link
              to="/expenses/create"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <Plus className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Create Expense
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Submit a new reimbursement request
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>

            <Link
              to="/invoices"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0F9FF] text-[#0EA5E9]">
                <UploadCloud className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Upload Invoice
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Scan receipt automatically with OCR
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>

            <Link
              to="/expenses"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#16A36A]">
                <History className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  View Expense History
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Track all submitted and draft claims
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
