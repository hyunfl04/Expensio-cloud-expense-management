import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  FileText,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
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
  ACCOUNTANT_RECENT_INVOICES,
  INVOICE_PROCESSING_BREAKDOWN,
} from '@/data/dashboardMockData';
import { formatCurrency } from '@/utils/format';

export const AccountantDashboard: React.FC = () => {
  const { activeCompany, currency } = useApp();

  const pickAmount = (vnd: number, usd: number) =>
    formatCurrency(currency === 'VND' ? vnd : usd, currency);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounting & OCR Workspace"
        subtitle={`Verify extracted invoices and financial records for ${activeCompany.name}.`}
        primaryAction={
          <Link to="/invoices">
            <Button leftIcon={<ScanLine className="h-4 w-4" />}>
              Review OCR
            </Button>
          </Link>
        }
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Invoices"
          value="148"
          subtitle="Uploaded across all departments"
          icon={<FileText className="h-5 w-5" />}
          iconTone="primary"
          motionDelay={0}
        />
        <StatCard
          label="OCR Processed"
          value="132"
          subtitle="89.2% extracted via Textract"
          icon={<ScanLine className="h-5 w-5" />}
          iconTone="info"
          motionDelay={0.05}
        />
        <StatCard
          label="Need Verification"
          value="11"
          subtitle="Awaiting accountant confirmation"
          icon={<AlertTriangle className="h-5 w-5" />}
          iconTone="warning"
          motionDelay={0.1}
        />
        <StatCard
          label="Verified Invoices"
          value="121"
          subtitle="Ready for period closing"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconTone="success"
          motionDelay={0.15}
        />
      </div>

      {/* Invoice Processing Overview + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Invoice Processing Overview</CardTitle>
              <CardDescription>
                Real-time pipeline breakdown across OCR extraction and verification.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-4">
            {INVOICE_PROCESSING_BREAKDOWN.map((item) => {
              const pct = Math.round((item.count / item.total) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-[#172B4D]">{item.label}</span>
                    <span className="font-semibold text-[#172B4D]">
                      {item.count} invoices{' '}
                      <span className="text-[#64748B] font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.color,
                      }}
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
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Shortcuts for invoice verification and accounting reports.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-3">
            <Link
              to="/invoices"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <ScanLine className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Review OCR
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Inspect extracted vendor, tax code & totals
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>

            <Link
              to="/invoices/INV-002"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#16A36A]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Verify Invoice
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Confirm flagged receipts & check duplicates
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>

            <Link
              to="/reports"
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0F9FF] text-[#0EA5E9]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Generate Report
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Export PDF & Excel financial statements
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>
              Latest uploaded invoices and Textract OCR status.
            </CardDescription>
          </div>
          <Link
            to="/invoices"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
          >
            <span>Open all invoices</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>

        <div className="hidden sm:block">
          <TableContainer className="border-0">
            <Table>
              <TableHeader>
                <TableRow className="h-11 hover:bg-transparent">
                  <TableHead>Invoice</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>OCR Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ACCOUNTANT_RECENT_INVOICES.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-[13px] font-semibold text-[#2563EB]">
                      {inv.id}
                    </TableCell>
                    <TableCell className="font-medium">{inv.vendor}</TableCell>
                    <TableCell className="font-semibold">
                      {pickAmount(inv.vnd, inv.usd)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={inv.ocrStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link to={`/invoices/${inv.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<FileCheck2 className="h-3.5 w-3.5" />}
                        >
                          Inspect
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
          {ACCOUNTANT_RECENT_INVOICES.map((inv) => (
            <Link
              key={inv.id}
              to={`/invoices/${inv.id}`}
              className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3.5 hover:bg-[#F8FAFC]"
            >
              <div>
                <p className="font-mono text-[13px] font-semibold text-[#2563EB]">
                  {inv.id}
                </p>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  {inv.vendor}
                </p>
              </div>
              <div className="text-right space-y-1">
                <p className="text-[14px] font-bold text-[#172B4D]">
                  {pickAmount(inv.vnd, inv.usd)}
                </p>
                <StatusBadge status={inv.ocrStatus} />
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
};
