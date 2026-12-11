import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  Receipt,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DepartmentBarChart,
  SpendingTrendChart,
} from '@/components/dashboard/DashboardCharts';
import { StatCard } from '@/components/dashboard/StatCard';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import {
  COMPANY_TREND_DATA,
  DEPARTMENT_SPENDING_DATA,
} from '@/data/dashboardMockData';
import { formatCurrency } from '@/utils/format';

export const AdminDashboard: React.FC = () => {
  const { activeCompany, currency } = useApp();

  const pickAmount = (vnd: number, usd: number) =>
    formatCurrency(currency === 'VND' ? vnd : usd, currency);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Executive Overview"
        subtitle={`Tenant governance, department spending, and budgets for ${activeCompany.name}.`}
        primaryAction={
          <Link to="/budgets">
            <Button leftIcon={<Wallet className="h-4 w-4" />}>
              Manage Budgets
            </Button>
          </Link>
        }
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Company Expenses"
          value={pickAmount(284500000, 11156)}
          subtitle="Across 5 active departments"
          icon={<Receipt className="h-5 w-5" />}
          iconTone="primary"
          motionDelay={0}
        />
        <StatCard
          label="Approved Expenses"
          value={pickAmount(231000000, 9058)}
          subtitle="81.2% of total submissions"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconTone="success"
          motionDelay={0.05}
        />
        <StatCard
          label="Pending Approvals"
          value="24"
          subtitle="Across department managers"
          icon={<Clock className="h-5 w-5" />}
          iconTone="warning"
          motionDelay={0.1}
        />
        <StatCard
          label="Total Employees"
          value="64"
          subtitle={`${activeCompany.plan} Tenant Plan`}
          icon={<Users className="h-5 w-5" />}
          iconTone="info"
          motionDelay={0.15}
        />
      </div>

      {/* Company Analytics Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>Expenses by Department</CardTitle>
              <CardDescription>
                Current month expenditure across departments.
              </CardDescription>
            </div>
          </CardHeader>
          <DepartmentBarChart data={DEPARTMENT_SPENDING_DATA} currency={currency} />
        </Card>

        <Card className="lg:col-span-6 transition-shadow hover:shadow-md">
          <CardHeader>
            <div>
              <CardTitle>Monthly Expense Trend</CardTitle>
              <CardDescription>
                6-month company-wide spending velocity.
              </CardDescription>
            </div>
          </CardHeader>
          <SpendingTrendChart data={COMPANY_TREND_DATA} currency={currency} />
        </Card>
      </div>

      {/* Budget Utilization + Management Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Budget Utilization</CardTitle>
              <CardDescription>
                Department budget tracking against monthly allocations.
              </CardDescription>
            </div>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
            >
              <span>All budgets</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <div className="space-y-4">
            {DEPARTMENT_SPENDING_DATA.map((dept) => {
              const used = currency === 'VND' ? dept.vnd : dept.usd;
              const allocated = currency === 'VND' ? dept.budgetVnd : dept.budgetUsd;
              const pct = Math.min(100, Math.round((used / allocated) * 100));
              const isHigh = pct >= 75;

              return (
                <div key={dept.department} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#172B4D]">
                        {dept.department}
                      </span>
                      {isHigh && (
                        <Badge tone="warning">{pct}% threshold</Badge>
                      )}
                    </div>
                    <span className="text-[13px] text-[#64748B]">
                      <strong className="text-[#172B4D]">
                        {formatCurrency(used, currency)}
                      </strong>{' '}
                      of {formatCurrency(allocated, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full ${
                        isHigh ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Management Overview</CardTitle>
              <CardDescription>
                Quick governance summary & system alerts.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="grid grid-cols-2 gap-3.5">
            <Link
              to="/employees"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <Users className="h-5 w-5 text-[#2563EB]" />
              <p className="mt-2.5 text-[20px] font-bold text-[#172B4D]">64</p>
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Employee Count
              </p>
            </Link>

            <Link
              to="/departments"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <Building2 className="h-5 w-5 text-[#163A63]" />
              <p className="mt-2.5 text-[20px] font-bold text-[#172B4D]">5</p>
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Active Departments
              </p>
            </Link>

            <Link
              to="/settings"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <Layers className="h-5 w-5 text-[#0EA5E9]" />
              <p className="mt-2.5 text-[20px] font-bold text-[#172B4D]">8</p>
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Categories
              </p>
            </Link>

            <Link
              to="/budgets"
              className="rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB]/70 p-4 transition-colors hover:bg-[#FFFBEB]"
            >
              <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
              <p className="mt-2.5 text-[20px] font-bold text-[#172B4D]">1</p>
              <p className="text-[12.5px] font-medium text-[#B45309]">
                Budget Alerts
              </p>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
