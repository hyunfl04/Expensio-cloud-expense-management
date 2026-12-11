import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Clock,
  Receipt,
  XCircle,
} from 'lucide-react';
import {
  DepartmentBarChart,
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
  DEPARTMENT_SPENDING_DATA,
  EMPLOYEE_TREND_DATA,
  MANAGER_APPROVAL_QUEUE,
  MANAGER_RECENT_DECISIONS,
} from '@/data/dashboardMockData';
import { formatCurrency, formatDate } from '@/utils/format';

export const ManagerDashboard: React.FC = () => {
  const { user, currency } = useApp();
  const firstName = user.fullName.split(' ')[0];

  const pickAmount = (vnd: number, usd: number) =>
    formatCurrency(currency === 'VND' ? vnd : usd, currency);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Approval Overview — ${firstName}`}
        subtitle={`Review pending expense requests for ${user.department}.`}
        primaryAction={
          <Link to="/approvals">
            <Button leftIcon={<CheckSquare className="h-4 w-4" />}>
              Review Queue
            </Button>
          </Link>
        }
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending Approvals"
          value="3"
          subtitle="Assigned to your review queue"
          icon={<Clock className="h-5 w-5" />}
          iconTone="warning"
          motionDelay={0}
        />
        <StatCard
          label="Approved This Month"
          value={pickAmount(68400000, 2682)}
          subtitle="18 team requests approved"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconTone="success"
          motionDelay={0.05}
        />
        <StatCard
          label="Rejected Requests"
          value="4"
          subtitle="Documented with rejection reasons"
          icon={<XCircle className="h-5 w-5" />}
          iconTone="danger"
          motionDelay={0.1}
        />
        <StatCard
          label="Team Expenses"
          value={pickAmount(92450000, 3625)}
          subtitle={user.department}
          icon={<Receipt className="h-5 w-5" />}
          iconTone="primary"
          motionDelay={0.15}
        />
      </div>

      {/* Approval Queue + Recent Decisions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Approval Queue</CardTitle>
              <CardDescription>
                Requests waiting for your verification and decision.
              </CardDescription>
            </div>
            <Link
              to="/approvals"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
            >
              <span>All requests</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <div className="hidden sm:block">
            <TableContainer className="border-0">
              <Table>
                <TableHeader>
                  <TableRow className="h-11 hover:bg-transparent">
                    <TableHead>Employee</TableHead>
                    <TableHead>Expense</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MANAGER_APPROVAL_QUEUE.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell>
                        <span className="font-semibold text-[#172B4D]">
                          {req.employee}
                        </span>
                        <p className="text-[12px] text-[#64748B]">
                          {req.department}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {req.expense}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {pickAmount(req.vnd, req.usd)}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatDate(req.date)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link to={`/approvals/${req.id}`}>
                          <Button size="sm" variant="outline">
                            Review
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>

          <div className="space-y-3 sm:hidden">
            {MANAGER_APPROVAL_QUEUE.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#172B4D]">
                    {req.employee}
                  </span>
                  <span className="font-bold text-[#172B4D]">
                    {pickAmount(req.vnd, req.usd)}
                  </span>
                </div>
                <p className="text-[13px] text-[#64748B]">{req.expense}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[12px] text-[#64748B]">
                    {formatDate(req.date)}
                  </span>
                  <Link to={`/approvals/${req.id}`}>
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Recent Decisions</CardTitle>
              <CardDescription>
                Latest approved and rejected team submissions.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-3">
            {MANAGER_RECENT_DECISIONS.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[#172B4D] truncate">
                    {item.employee} · {item.expense}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                  <span>{item.note}</span>
                  <span className="font-semibold text-[#172B4D] ml-2 shrink-0">
                    {pickAmount(item.vnd, item.usd)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Team Spending Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>Expenses by Department</CardTitle>
              <CardDescription>Comparison across company teams.</CardDescription>
            </div>
          </CardHeader>
          <DepartmentBarChart data={DEPARTMENT_SPENDING_DATA} currency={currency} />
        </Card>

        <Card className="lg:col-span-6 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>Monthly Team Spending Trend</CardTitle>
              <CardDescription>6-month rolling expense trajectory.</CardDescription>
            </div>
          </CardHeader>
          <SpendingTrendChart data={EMPLOYEE_TREND_DATA} currency={currency} />
        </Card>
      </div>
    </div>
  );
};
