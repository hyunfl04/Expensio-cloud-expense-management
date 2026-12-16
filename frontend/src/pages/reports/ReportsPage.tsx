import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  PieChart as PieChartIcon,
  Receipt,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { StatCard } from '@/components/dashboard/StatCard';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  Select,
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
import { useExpenses } from '@/contexts/ExpenseContext';
import { expensioApi } from '@/services/endpoints';
import { DEPARTMENT_SPENDING_DATA } from '@/data/dashboardMockData';
import { DEPARTMENTS, EXPENSE_CATEGORIES } from '@/types/expense';
import { formatCurrency, formatDate, type CurrencyCode } from '@/utils/format';

const CHART_COLORS = [
  '#2563EB',
  '#163A63',
  '#0EA5E9',
  '#16A36A',
  '#F59E0B',
  '#64748B',
];

const USD_TO_VND = 25500;

function toDisplayAmount(amount: number, sourceCurrency: CurrencyCode, targetCurrency: CurrencyCode): number {
  if (sourceCurrency === targetCurrency) return amount;
  if (sourceCurrency === 'USD' && targetCurrency === 'VND') {
    return Math.round(amount * USD_TO_VND);
  }
  return Number((amount / USD_TO_VND).toFixed(2));
}

function formatCompactAxis(value: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${value}`;
  }
  return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${value}`;
}

export const ReportsPage: React.FC = () => {
  const { activeCompany, currency, isAuthenticated } = useApp();
  const { expenses } = useExpenses();

  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [exportModalOpen, setExportModalOpen] = useState<'pdf' | 'excel' | null>(null);
  const [exportIncludeDetails, setExportIncludeDetails] = useState(true);

  const filteredExpenses = useMemo(
    () =>
      expenses.filter((item) => {
        if (departmentFilter !== 'ALL' && item.department !== departmentFilter) {
          return false;
        }
        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
          return false;
        }
        if (statusFilter !== 'ALL' && item.status !== statusFilter) {
          return false;
        }
        if (dateFrom && item.expenseDate < dateFrom) return false;
        if (dateTo && item.expenseDate > dateTo) return false;
        return true;
      }),
    [expenses, departmentFilter, categoryFilter, statusFilter, dateFrom, dateTo]
  );

  const metrics = useMemo(() => {
    let total = 0;
    let approved = 0;
    let pending = 0;

    for (const item of filteredExpenses) {
      const converted = toDisplayAmount(item.amount, item.currency, currency);
      total += converted;
      if (item.status === 'approved') approved += converted;
      if (item.status === 'pending' || item.status === 'processing') pending += converted;
    }

    const totalBudget = DEPARTMENT_SPENDING_DATA.reduce(
      (sum, dept) => sum + (currency === 'VND' ? dept.budgetVnd : dept.budgetUsd),
      0
    );
    const utilizationPct =
      totalBudget > 0 ? Math.min(100, Math.round((total / totalBudget) * 100)) : 0;

    return { total, approved, pending, utilizationPct };
  }, [filteredExpenses, currency]);

  const monthlyLineData = useMemo(() => {
    const baseHistory = [
      { month: 'Jul', vnd: 18500000, usd: 725 },
      { month: 'Aug', vnd: 22400000, usd: 878 },
      { month: 'Sep', vnd: 19800000, usd: 776 },
      { month: 'Oct', vnd: 27600000, usd: 1082 },
      { month: 'Nov', vnd: 31200000, usd: 1224 },
    ];
    const historyPoints = baseHistory.map((pt) => ({
      month: pt.month,
      amount: currency === 'VND' ? pt.vnd : pt.usd,
    }));

    return [
      ...historyPoints,
      { month: 'Dec (Current)', amount: Math.round(metrics.total) },
    ];
  }, [currency, metrics.total]);

  const categoryDonutData = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of filteredExpenses) {
      const converted = toDisplayAmount(item.amount, item.currency, currency);
      map.set(item.category, (map.get(item.category) ?? 0) + converted);
    }
    return Array.from(map.entries()).map(([name, value], idx) => ({
      name,
      value: Number(value.toFixed(2)),
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
  }, [filteredExpenses, currency]);

  const departmentBarData = useMemo(() => {
    const map = new Map<string, number>();
    for (const dept of DEPARTMENTS) {
      map.set(dept, 0);
    }
    for (const item of filteredExpenses) {
      const converted = toDisplayAmount(item.amount, item.currency, currency);
      map.set(item.department, (map.get(item.department) ?? 0) + converted);
    }
    return Array.from(map.entries()).map(([department, amount]) => ({
      department: department.replace(' & Accounting', ''),
      amount: Number(amount.toFixed(2)),
    }));
  }, [filteredExpenses, currency]);

  const hasFilters =
    departmentFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    dateFrom !== '2026-12-01' ||
    dateTo !== '2026-12-31';

  const resetFilters = () => {
    setDateFrom('2026-12-01');
    setDateTo('2026-12-31');
    setDepartmentFilter('ALL');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
  };

  const downloadExcelCsv = async () => {
    if (isAuthenticated) {
      try {
        const res = await expensioApi.reports.exportExcel({
          from: dateFrom,
          to: dateTo,
        });
        const blob = new Blob([res.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `expensio-report-${new Date().toISOString().slice(0, 10)}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setExportModalOpen(null);
        toast.success('Exported Excel report from server');
        return;
      } catch {
        toast.error('Failed to export Excel from server');
        return;
      }
    }
    const headers = [
      'Expense ID',
      'Title',
      'Category',
      'Department',
      'Expense Date',
      'Original Amount',
      'Currency',
      'Status',
      'Requester',
    ];
    const rows = filteredExpenses.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.category,
      e.department,
      e.expenseDate,
      e.amount,
      e.currency,
      e.status.toUpperCase(),
      `"${e.submittedBy}"`,
    ]);

    const summaryLines = [
      `"Company","${activeCompany.name}"`,
      `"Date Range","${dateFrom || 'All'} to ${dateTo || 'All'}"`,
      `"Total (${currency})","${metrics.total}"`,
      '',
    ];

    const csvContent =
      '\uFEFF' +
      [
        ...(exportIncludeDetails ? summaryLines : []),
        headers.join(','),
        ...rows.map((r) => r.join(',')),
      ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expensio-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportModalOpen(null);
    toast.success('Exported Excel-compatible CSV report');
  };

  const triggerPdfPrint = async () => {
    if (isAuthenticated) {
      try {
        const res = await expensioApi.reports.exportPdf({
          from: dateFrom,
          to: dateTo,
        });
        const blob = new Blob([res.data], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `expensio-report-${new Date().toISOString().slice(0, 10)}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setExportModalOpen(null);
        toast.success('Exported PDF report from server');
        return;
      } catch {
        toast.error('Failed to export PDF from server');
        return;
      }
    }
    setExportModalOpen(null);
    toast.success('Preparing print-ready PDF report...');
    window.setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle={`Financial insights, budget utilization, and exportable statements for ${activeCompany.name}.`}
        secondaryActions={
          <Button
            variant="outline"
            leftIcon={<FileText className="h-4 w-4" />}
            onClick={() => setExportModalOpen('pdf')}
          >
            Export PDF
          </Button>
        }
        primaryAction={
          <Button
            leftIcon={<FileSpreadsheet className="h-4 w-4" />}
            onClick={() => setExportModalOpen('excel')}
          >
            Export Excel
          </Button>
        }
      />

      {/* 10.3 Filters */}
      <Card padding="md">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="From Date"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
          <Select
            label="Department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            options={[
              { label: 'All Departments', value: 'ALL' },
              ...DEPARTMENTS.map((d) => ({ label: d, value: d })),
            ]}
          />
          <Select
            label="Expense Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { label: 'All Categories', value: 'ALL' },
              ...EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c })),
            ]}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Approved', value: 'approved' },
              { label: 'Pending', value: 'pending' },
              { label: 'Processing', value: 'processing' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'Draft', value: 'draft' },
            ]}
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex justify-end border-t border-[#E2E8F0] pt-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={resetFilters}
              leftIcon={<X className="h-3.5 w-3.5" />}
            >
              Reset Filters
            </Button>
          </div>
        )}
      </Card>

      {/* 10.1 Overview KPIs */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Expenses"
          value={formatCurrency(metrics.total, currency)}
          subtitle={`${filteredExpenses.length} matching records`}
          icon={<Receipt className="h-5 w-5" />}
          iconTone="primary"
        />
        <StatCard
          label="Approved Amount"
          value={formatCurrency(metrics.approved, currency)}
          subtitle="Verified for reimbursement"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconTone="success"
        />
        <StatCard
          label="Pending Amount"
          value={formatCurrency(metrics.pending, currency)}
          subtitle="In review or OCR processing"
          icon={<Clock className="h-5 w-5" />}
          iconTone="warning"
        />
        <StatCard
          label="Budget Utilization"
          value={`${metrics.utilizationPct}%`}
          subtitle="Against monthly department cap"
          icon={<PieChartIcon className="h-5 w-5" />}
          iconTone="info"
        />
      </div>

      {/* 10.2 Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Expense Trend – Line Chart */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Monthly Expense Trend</CardTitle>
              <CardDescription>
                6-month expenditure trajectory ({currency}).
              </CardDescription>
            </div>
          </CardHeader>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyLineData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactAxis(Number(v), currency)}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '13px',
                  }}
                  formatter={(val) => [formatCurrency(Number(val ?? 0), currency), 'Total']}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Expenses by Category – Donut Chart */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Expenses by Category</CardTitle>
              <CardDescription>Filtered breakdown by category.</CardDescription>
            </div>
          </CardHeader>

          {categoryDonutData.length === 0 ? (
            <EmptyState
              title="No category data"
              description="Adjust filters to view category breakdown."
            />
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-[220px] w-full sm:w-[200px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDonutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {categoryDonutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {categoryDonutData.map((entry) => (
                  <div
                    key={entry.name}
                    className="flex items-center justify-between gap-2 text-[12.5px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="truncate font-medium text-[#172B4D]">
                        {entry.name}
                      </span>
                    </div>
                    <span className="font-semibold text-[#172B4D] shrink-0">
                      {formatCurrency(entry.value, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Expenses by Department – Bar Chart */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Expenses by Department</CardTitle>
              <CardDescription>Filtered spend per department.</CardDescription>
            </div>
          </CardHeader>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentBarData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fill: '#64748B', fontSize: 11.5 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactAxis(Number(v), currency)}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(Number(val ?? 0), currency), 'Spend']}
                />
                <Bar dataKey="amount" fill="#163A63" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Budget Utilization – Progress Chart */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Budget Utilization</CardTitle>
              <CardDescription>
                Department monthly budget consumption and remaining allowance.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-4">
            {DEPARTMENT_SPENDING_DATA.map((dept) => {
              const used = currency === 'VND' ? dept.vnd : dept.usd;
              const allocated = currency === 'VND' ? dept.budgetVnd : dept.budgetUsd;
              const remaining = Math.max(0, allocated - used);
              const pct = Math.min(100, Math.round((used / allocated) * 100));
              const isAlert = pct >= 75;

              return (
                <div key={dept.department} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#172B4D]">
                        {dept.department}
                      </span>
                      <Badge tone={isAlert ? 'warning' : 'primary'}>{pct}% used</Badge>
                    </div>
                    <span className="text-[12.5px] text-[#64748B]">
                      Remaining: <strong className="text-[#172B4D]">{formatCurrency(remaining, currency)}</strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full ${
                        isAlert ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Filtered Breakdown Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Filtered Expense Breakdown</CardTitle>
            <CardDescription>
              Records included in the current report and export output.
            </CardDescription>
          </div>
          <Badge tone="neutral">{filteredExpenses.length} items</Badge>
        </CardHeader>

        {filteredExpenses.length === 0 ? (
          <EmptyState
            title="No records match the selected filters"
            description="Adjust your date range, department, category, or status filter."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <TableContainer className="border-0">
            <Table>
              <TableHeader>
                <TableRow className="h-11 hover:bg-transparent">
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-[13px] font-semibold text-[#2563EB]">
                      {item.id}
                    </TableCell>
                    <TableCell className="max-w-[240px] truncate font-medium">
                      {item.title}
                    </TableCell>
                    <TableCell className="text-[#64748B]">{item.department}</TableCell>
                    <TableCell className="text-[#64748B]">{item.category}</TableCell>
                    <TableCell className="text-[#64748B]">
                      {formatDate(item.expenseDate)}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(
                        toDisplayAmount(item.amount, item.currency, currency),
                        currency
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Export Confirmation Modal (Pre-export filter/date review) */}
      <Modal
        open={exportModalOpen !== null}
        onClose={() => setExportModalOpen(null)}
        title={
          exportModalOpen === 'pdf'
            ? 'Export Financial Report (PDF)'
            : 'Export Financial Report (Excel / CSV)'
        }
        description="Confirm your selected period and active filters before exporting."
        footer={
          <>
            <Button variant="outline" onClick={() => setExportModalOpen(null)}>
              Cancel
            </Button>
            <Button
              leftIcon={<Download className="h-4 w-4" />}
              onClick={
                exportModalOpen === 'pdf' ? triggerPdfPrint : downloadExcelCsv
              }
            >
              {exportModalOpen === 'pdf' ? 'Generate PDF' : 'Download Excel (.csv)'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="From Date"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <Input
              label="To Date"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[13px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Department</span>
              <span className="font-semibold text-[#172B4D]">
                {departmentFilter === 'ALL' ? 'All Departments' : departmentFilter}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Category</span>
              <span className="font-semibold text-[#172B4D]">
                {categoryFilter === 'ALL' ? 'All Categories' : categoryFilter}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Records Included</span>
              <span className="font-semibold text-[#2563EB]">
                {filteredExpenses.length} expenses
              </span>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-[13px] text-[#172B4D] cursor-pointer">
            <input
              type="checkbox"
              checked={exportIncludeDetails}
              onChange={(e) => setExportIncludeDetails(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>Include report summary header (company & totals)</span>
          </label>
        </div>
      </Modal>
    </div>
  );
};
