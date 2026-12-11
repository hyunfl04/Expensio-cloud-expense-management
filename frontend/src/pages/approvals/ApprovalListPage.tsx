import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Eye, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  Card,
  EmptyState,
  Input,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { useApprovals } from '@/contexts/ApprovalContext';
import type { ApprovalStatus } from '@/types/approval';
import { formatCurrency, formatDate } from '@/utils/format';

type ApprovalTab = ApprovalStatus | 'all';

export const ApprovalListPage: React.FC = () => {
  const { approvals } = useApprovals();
  const [activeTab, setActiveTab] = useState<ApprovalTab>('pending');
  const [search, setSearch] = useState('');

  const counts = useMemo(
    () => ({
      pending: approvals.filter((a) => a.status === 'pending').length,
      approved: approvals.filter((a) => a.status === 'approved').length,
      rejected: approvals.filter((a) => a.status === 'rejected').length,
      all: approvals.length,
    }),
    [approvals]
  );

  const filteredApprovals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvals.filter((item) => {
      if (activeTab !== 'all' && item.status !== activeTab) return false;
      if (
        q &&
        !item.id.toLowerCase().includes(q) &&
        !item.employeeName.toLowerCase().includes(q) &&
        !item.expenseTitle.toLowerCase().includes(q) &&
        !item.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [approvals, activeTab, search]);

  const tabs: { key: ApprovalTab; label: string; count: number }[] = [
    { key: 'pending', label: 'Pending', count: counts.pending },
    { key: 'approved', label: 'Approved', count: counts.approved },
    { key: 'rejected', label: 'Rejected', count: counts.rejected },
    { key: 'all', label: 'All Requests', count: counts.all },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approval Requests"
        subtitle="Review employee expense claims, inspect attached invoices, and document decisions."
      />

      {/* Tabs + Search Bar */}
      <Card padding="md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F5F7FB] p-1">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#172B4D]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#172B4D]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72">
            <Input
              placeholder="Search employee, title, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
        </div>
      </Card>

      {/* Approval Table / Empty */}
      {filteredApprovals.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No approval requests in this view"
          description={
            activeTab === 'pending'
              ? 'All pending expense requests in your scope have been reviewed.'
              : 'Try switching tabs or adjusting your search query.'
          }
          actionLabel={activeTab !== 'all' ? 'View All Requests' : undefined}
          onAction={() => setActiveTab('all')}
        />
      ) : (
        <>
          <div className="hidden lg:block">
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow className="h-11 hover:bg-transparent">
                    <TableHead>Request ID</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Expense Title</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApprovals.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-mono text-[13px] font-semibold text-[#2563EB]">
                        <Link to={`/approvals/${req.id}`} className="hover:underline">
                          {req.id}
                        </Link>
                      </TableCell>
                      <TableCell className="font-semibold text-[#172B4D]">
                        {req.employeeName}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {req.department}
                      </TableCell>
                      <TableCell className="max-w-[240px] truncate">
                        {req.expenseTitle}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(req.amount, req.currency)}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatDate(req.submittedDate)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={req.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Link to={`/approvals/${req.id}`}>
                          <Button
                            size="sm"
                            variant={req.status === 'pending' ? 'primary' : 'outline'}
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                          >
                            View Details
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>

          {/* Mobile / Tablet Card List */}
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {filteredApprovals.map((req) => (
              <Card key={req.id} padding="md" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[12px] font-semibold text-[#2563EB]">
                      {req.id}
                    </span>
                    <h3 className="text-[15px] font-semibold text-[#172B4D]">
                      {req.expenseTitle}
                    </h3>
                    <p className="text-[12.5px] text-[#64748B]">
                      {req.employeeName} · {req.department}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#64748B]">
                    {formatDate(req.submittedDate)}
                  </span>
                  <span className="text-[15px] font-bold text-[#172B4D]">
                    {formatCurrency(req.amount, req.currency)}
                  </span>
                </div>

                <div className="border-t border-[#E2E8F0] pt-3">
                  <Link to={`/approvals/${req.id}`} className="block">
                    <Button
                      size="sm"
                      variant={req.status === 'pending' ? 'primary' : 'outline'}
                      className="w-full"
                    >
                      View Details
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
