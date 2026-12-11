import React, { useState } from 'react';
import { Info, Plus, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import { DEPARTMENTS, EXPENSE_CATEGORIES } from '@/types/expense';
import { formatCurrency } from '@/utils/format';

interface BudgetItem {
  id: string;
  name: string;
  department: string;
  category: string;
  period: string;
  allocatedVnd: number;
  allocatedUsd: number;
  usedVnd: number;
  usedUsd: number;
}

const INITIAL_BUDGETS: BudgetItem[] = [
  {
    id: 'BDG-01',
    name: 'Marketing Q4 Campaigns',
    department: 'Marketing',
    category: 'Client Meeting',
    period: 'Dec 2026',
    allocatedVnd: 255000000,
    allocatedUsd: 10000,
    usedVnd: 191250000,
    usedUsd: 7500,
  },
  {
    id: 'BDG-02',
    name: 'Engineering Cloud & Hardware',
    department: 'Product Engineering',
    category: 'Software & Cloud',
    period: 'Dec 2026',
    allocatedVnd: 130000000,
    allocatedUsd: 5100,
    usedVnd: 92450000,
    usedUsd: 3625,
  },
  {
    id: 'BDG-03',
    name: 'Enterprise Sales Travel',
    department: 'Sales',
    category: 'Travel',
    period: 'Dec 2026',
    allocatedVnd: 95000000,
    allocatedUsd: 3725,
    usedVnd: 61200000,
    usedUsd: 2400,
  },
  {
    id: 'BDG-04',
    name: 'Office Operations & Supplies',
    department: 'Operations',
    category: 'Office Supplies',
    period: 'Dec 2026',
    allocatedVnd: 65000000,
    allocatedUsd: 2550,
    usedVnd: 35700000,
    usedUsd: 1400,
  },
];

export const BudgetsPage: React.FC = () => {
  const { currency } = useApp();
  const [budgets, setBudgets] = useState<BudgetItem[]>(INITIAL_BUDGETS);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [period, setPeriod] = useState('Dec 2026');
  const [allocatedInput, setAllocatedInput] = useState('50000000');

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Please enter a budget name.');
      return;
    }

    const amount = Math.max(1, Number(allocatedInput) || 0);
    const allocatedVnd = currency === 'VND' ? amount : Math.round(amount * 25500);
    const allocatedUsd = currency === 'USD' ? amount : Math.round(amount / 25500);

    const newItem: BudgetItem = {
      id: `BDG-${String(budgets.length + 1).padStart(2, '0')}`,
      name: name.trim(),
      department,
      category,
      period,
      allocatedVnd,
      allocatedUsd,
      usedVnd: 0,
      usedUsd: 0,
    };

    setBudgets((prev) => [newItem, ...prev]);
    setModalOpen(false);
    setName('');
    toast.success(`Created budget "${newItem.name}"`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets"
        subtitle="Track department allocations, actual spending, and threshold utilization rates."
        primaryAction={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setModalOpen(true)}
          >
            Create Budget
          </Button>
        }
      />

      {/* Preview Note */}
      <div className="flex items-start gap-3 rounded-xl border border-[#0EA5E9]/30 bg-[#F0F9FF] px-4 py-3 text-[13px] text-[#172B4D]">
        <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0EA5E9]" />
        <span>
          Displayed budget figures are sample workspace planning values ready to sync with the backend <code>/api/budgets</code> service.
        </span>
      </div>

      {/* Summary Highlight Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {budgets.slice(0, 2).map((b) => {
          const allocated = currency === 'VND' ? b.allocatedVnd : b.allocatedUsd;
          const used = currency === 'VND' ? b.usedVnd : b.usedUsd;
          const remaining = Math.max(0, allocated - used);
          const pct = allocated > 0 ? Math.min(100, Math.round((used / allocated) * 100)) : 0;

          return (
            <Card key={b.id} padding="md" className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#172B4D]">
                      {b.department} — {b.name}
                    </h3>
                    <p className="text-[12px] text-[#64748B]">
                      {b.category} · {b.period}
                    </p>
                  </div>
                </div>
                <Badge tone={pct >= 75 ? 'warning' : 'success'}>
                  {pct}% used
                </Badge>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                <div
                  className={`h-full rounded-full ${
                    pct >= 75 ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#64748B]">
                  <strong className="text-[#172B4D]">
                    {formatCurrency(used, currency)}
                  </strong>{' '}
                  of {formatCurrency(allocated, currency)}
                </span>
                <span className="font-medium text-[#16A36A]">
                  Remaining: {formatCurrency(remaining, currency)}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Full Budget Table */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="h-11 hover:bg-transparent">
              <TableHead>Budget Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Allocated</TableHead>
              <TableHead>Used</TableHead>
              <TableHead>Remaining</TableHead>
              <TableHead>Utilization Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {budgets.map((b) => {
              const allocated = currency === 'VND' ? b.allocatedVnd : b.allocatedUsd;
              const used = currency === 'VND' ? b.usedVnd : b.usedUsd;
              const remaining = Math.max(0, allocated - used);
              const pct =
                allocated > 0 ? Math.min(100, Math.round((used / allocated) * 100)) : 0;

              return (
                <TableRow key={b.id}>
                  <TableCell className="font-semibold text-[#172B4D]">
                    {b.name}
                  </TableCell>
                  <TableCell className="text-[#64748B]">{b.department}</TableCell>
                  <TableCell className="text-[#64748B]">{b.category}</TableCell>
                  <TableCell className="text-[#64748B]">{b.period}</TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(allocated, currency)}
                  </TableCell>
                  <TableCell className="font-semibold text-[#172B4D]">
                    {formatCurrency(used, currency)}
                  </TableCell>
                  <TableCell className="font-medium text-[#16A36A]">
                    {formatCurrency(remaining, currency)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-[#F1F5F9]">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 75 ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <Badge tone={pct >= 75 ? 'warning' : 'primary'}>
                        {pct}%
                      </Badge>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Department Budget"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBudget}>Save Budget</Button>
          </>
        }
      >
        <form onSubmit={handleCreateBudget} className="space-y-4">
          <Input
            label="Budget Name"
            requiredMark
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Q1 2027 Cloud Infrastructure"
          />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Select
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              options={DEPARTMENTS.map((d) => ({ label: d, value: d }))}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="Budget Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
            <Input
              label={`Allocated Amount (${currency})`}
              type="number"
              value={allocatedInput}
              onChange={(e) => setAllocatedInput(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
