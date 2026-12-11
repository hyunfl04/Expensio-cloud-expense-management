import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  SessionExpiredBanner,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import type { BusinessStatus } from '@/types';
import { formatCurrency, formatDate } from '@/utils/format';

const COLOR_TOKENS = [
  { name: 'Primary', hex: '#2563EB', usage: 'Button, link, active', darkText: false },
  { name: 'Primary Dark', hex: '#163A63', usage: 'Sidebar, logo', darkText: false },
  { name: 'Primary Light', hex: '#EFF6FF', usage: 'Selected background', darkText: true },
  { name: 'Background', hex: '#F5F7FB', usage: 'Page canvas', darkText: true },
  { name: 'Surface', hex: '#FFFFFF', usage: 'Card, modal', darkText: true },
  { name: 'Text Primary', hex: '#172B4D', usage: 'Headings', darkText: false },
  { name: 'Text Secondary', hex: '#64748B', usage: 'Descriptions', darkText: false },
  { name: 'Border', hex: '#E2E8F0', usage: 'Dividers & borders', darkText: true },
  { name: 'Success', hex: '#16A36A', usage: 'Approved', darkText: false },
  { name: 'Warning', hex: '#F59E0B', usage: 'Pending', darkText: false },
  { name: 'Danger', hex: '#DC5252', usage: 'Rejected', darkText: false },
  { name: 'Info', hex: '#0EA5E9', usage: 'Processing', darkText: false },
];

const SAMPLE_STATUSES: BusinessStatus[] = [
  'approved',
  'pending',
  'rejected',
  'processing',
  'draft',
  'verified',
  'needs_review',
  'failed',
];

const SAMPLE_ROWS = [
  {
    id: 'EX-0041',
    title: 'AWS Cloud Infrastructure (Nov)',
    category: 'Software & Cloud',
    date: '2026-12-05',
    vnd: 3150000,
    usd: 123.5,
    status: 'approved' as BusinessStatus,
  },
  {
    id: 'EX-0042',
    title: 'Client Onboarding Lunch',
    category: 'Client Meeting',
    date: '2026-12-06',
    vnd: 2150000,
    usd: 85.0,
    status: 'pending' as BusinessStatus,
  },
  {
    id: 'EX-0043',
    title: 'Airport Taxi Reimbursement',
    category: 'Transportation',
    date: '2026-12-07',
    vnd: 1120000,
    usd: 45.0,
    status: 'rejected' as BusinessStatus,
  },
  {
    id: 'EX-0044',
    title: 'Office Stationery Bundle',
    category: 'Office Supplies',
    date: '2026-12-08',
    vnd: 890000,
    usd: 35.0,
    status: 'processing' as BusinessStatus,
  },
];

export const DesignSystemPage: React.FC = () => {
  const { currency } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [tableState, setTableState] = useState<'ready' | 'loading' | 'empty' | 'error'>('ready');
  const [page, setPage] = useState(1);
  const [sampleTitle, setSampleTitle] = useState('');
  const [sampleError, setSampleError] = useState('Expense title must be at least 3 characters.');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Design System & UI Kit"
        subtitle="Phase 1 foundation tokens, typography, component standards, and required business UI states."
        primaryAction={
          <Button
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => toast.success('Expensio toast notification verified!')}
          >
            Trigger Toast
          </Button>
        }
        secondaryActions={
          <Button variant="outline" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
        }
      />

      {/* Session Expired Banner Demo */}
      <SessionExpiredBanner
        onSignInAgain={() => toast.info('Redirecting to /login...')}
      />

      {/* 1.1 Color Palette */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>1.1 Color Palette & Semantic Tokens</CardTitle>
            <CardDescription>
              Light-mode Navy Blue + Royal Blue palette with consistent status tokens.
            </CardDescription>
          </div>
          <Badge tone="primary">12 Tokens</Badge>
        </CardHeader>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.name}
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
            >
              <div
                className="h-16 w-full flex items-end p-2.5 border-b border-[#E2E8F0]/60"
                style={{ backgroundColor: token.hex }}
              >
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    token.darkText
                      ? 'bg-white/90 text-[#172B4D]'
                      : 'bg-black/25 text-white'
                  }`}
                >
                  {token.hex}
                </span>
              </div>
              <div className="p-3">
                <p className="text-[13px] font-semibold text-[#172B4D]">
                  {token.name}
                </p>
                <p className="mt-0.5 text-[12px] text-[#64748B]">{token.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 1.2 Typography & Status Badges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>1.2 Typography Scale</CardTitle>
              <CardDescription>Inter & Plus Jakarta Sans hierarchy.</CardDescription>
            </div>
          </CardHeader>
          <div className="space-y-4 divide-y divide-[#E2E8F0]">
            <div className="pb-3">
              <span className="text-[12px] text-[#64748B]">Page Title · 26–30px Bold</span>
              <p className="text-[28px] font-bold tracking-tight text-[#172B4D]">
                Manage Expenses Smarter
              </p>
            </div>
            <div className="pb-3">
              <span className="text-[12px] text-[#64748B]">Section Title · 18–20px Semibold</span>
              <p className="text-[19px] font-semibold text-[#172B4D]">
                Approval Workflow & OCR Verification
              </p>
            </div>
            <div className="pb-3">
              <span className="text-[12px] text-[#64748B]">Card Title · 14–16px Semibold</span>
              <p className="text-[15px] font-semibold text-[#172B4D]">
                Monthly Department Spending
              </p>
            </div>
            <div className="pb-3">
              <span className="text-[12px] text-[#64748B]">Body Text · 14px Regular</span>
              <p className="text-[14px] text-[#172B4D]">
                Every expense request includes receipt verification and role-based approval logs.
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#64748B]">Caption · 12px Medium</span>
              <p className="text-[12px] text-[#64748B]">
                Last updated Dec 08, 2026 · Multi-tenant isolated workspace
              </p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>1.3 Buttons & Status Badges</CardTitle>
              <CardDescription>
                40–44px buttons (8px radius) and paired text + color status badges.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-6">
            <div>
              <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                Button Variants
              </p>
              <div className="flex flex-wrap gap-3">
                <Button leftIcon={<Plus className="h-4 w-4" />}>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                  Reject
                </Button>
                <Button loading>Processing</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                Consistent Status Badges
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SAMPLE_STATUSES.map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Form Inputs & Validation */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Form Controls & Validation States</CardTitle>
            <CardDescription>
              44px input height, explicit labels above fields, and inline validation feedback.
            </CardDescription>
          </div>
        </CardHeader>

        <div className="grid gap-5 md:grid-cols-3">
          <Input
            label="Search Expenses"
            placeholder="Search by ID, title, or merchant..."
            leftIcon={<Search className="h-4 w-4" />}
            helperText="Press Enter to filter expense records."
          />
          <Input
            label="Expense Title"
            requiredMark
            value={sampleTitle}
            onChange={(e) => {
              const val = e.target.value;
              setSampleTitle(val);
              setSampleError(
                val.trim().length >= 3
                  ? ''
                  : 'Expense title must be at least 3 characters.'
              );
            }}
            placeholder="e.g., Client Dinner in District 1"
            error={sampleError || undefined}
          />
          <Select
            label="Expense Currency"
            requiredMark
            defaultValue={currency}
            options={[
              { label: 'Vietnamese Dong (VND)', value: 'VND' },
              { label: 'US Dollar (USD)', value: 'USD' },
            ]}
            helperText="Multi-currency formatting applies across tables."
          />
        </div>
      </Card>

      {/* Required UI States (Table / Loading / Empty / Error) */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Table & Mandatory UI States</CardTitle>
            <CardDescription>
              Switch between Ready, Loading Skeleton, Empty, and Error states to inspect behavior.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ready', 'loading', 'empty', 'error'] as const).map((state) => (
              <Button
                key={state}
                size="sm"
                variant={tableState === state ? 'primary' : 'outline'}
                onClick={() => setTableState(state)}
              >
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </Button>
            ))}
          </div>
        </CardHeader>

        {tableState === 'loading' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <CardSkeleton />
              <CardSkeleton />
            </div>
            <TableSkeleton rows={4} columns={6} />
          </div>
        )}

        {tableState === 'empty' && (
          <EmptyState
            icon={<UploadCloud className="h-6 w-6" />}
            title="No expenses yet"
            description="You haven't created any expense requests. Start by adding your first expense."
            actionLabel="+ Create Expense"
            onAction={() => toast.info('Opening Create Expense form...')}
          />
        )}

        {tableState === 'error' && (
          <ErrorState
            message="Failed to fetch expense records from the server. Please check your connection and try again."
            onRetry={() => {
              setTableState('ready');
              toast.success('Data reloaded successfully');
            }}
          />
        )}

        {tableState === 'ready' && (
          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow className="h-11 hover:bg-transparent">
                  <TableHead>Expense ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SAMPLE_ROWS.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-[13px] font-semibold text-[#2563EB]">
                      {row.id}
                    </TableCell>
                    <TableCell className="font-medium">{row.title}</TableCell>
                    <TableCell className="text-[#64748B]">{row.category}</TableCell>
                    <TableCell className="text-[#64748B]">
                      {formatDate(row.date)}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(currency === 'VND' ? row.vnd : row.usd, currency)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination
              page={page}
              totalPages={3}
              totalItems={12}
              pageSize={4}
              onPageChange={setPage}
            />
          </TableContainer>
        )}
      </Card>

      {/* Modal Preview */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm Expense Approval"
        description="Important actions require explicit confirmation to prevent accidental approvals."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={() => {
                setModalOpen(false);
                toast.success('Expense EX-0042 approved');
              }}
            >
              Confirm Approval
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-[#64748B]">
          You are about to approve{' '}
          <span className="font-semibold text-[#172B4D]">
            EX-0042 – Client Onboarding Lunch
          </span>{' '}
          for{' '}
          <span className="font-semibold text-[#172B4D]">
            {formatCurrency(currency === 'VND' ? 2150000 : 85, currency)}
          </span>
          . This action will be recorded in the audit log.
        </p>
      </Modal>
    </div>
  );
};
