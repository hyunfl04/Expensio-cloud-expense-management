import React, { useState } from 'react';
import { Building2, Edit3, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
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
import { formatCurrency } from '@/utils/format';

interface DepartmentItem {
  id: string;
  name: string;
  managerName: string;
  employeeCount: number;
  expenseCount: number;
  monthlyBudgetVnd: number;
  monthlyBudgetUsd: number;
  status: 'active' | 'archived';
}

const INITIAL_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'DEPT-01',
    name: 'Product Engineering',
    managerName: 'Sarah Tran',
    employeeCount: 24,
    expenseCount: 18,
    monthlyBudgetVnd: 130000000,
    monthlyBudgetUsd: 5100,
    status: 'active',
  },
  {
    id: 'DEPT-02',
    name: 'Marketing',
    managerName: 'Lan Do',
    employeeCount: 12,
    expenseCount: 9,
    monthlyBudgetVnd: 102000000,
    monthlyBudgetUsd: 4000,
    status: 'active',
  },
  {
    id: 'DEPT-03',
    name: 'Sales',
    managerName: 'David Bui',
    employeeCount: 16,
    expenseCount: 14,
    monthlyBudgetVnd: 95000000,
    monthlyBudgetUsd: 3725,
    status: 'active',
  },
  {
    id: 'DEPT-04',
    name: 'Finance & Accounting',
    managerName: 'Minh Le',
    employeeCount: 6,
    expenseCount: 4,
    monthlyBudgetVnd: 45000000,
    monthlyBudgetUsd: 1765,
    status: 'active',
  },
  {
    id: 'DEPT-05',
    name: 'R&D Sandbox (Empty)',
    managerName: 'Hoang Pham',
    employeeCount: 0,
    expenseCount: 0,
    monthlyBudgetVnd: 20000000,
    monthlyBudgetUsd: 785,
    status: 'active',
  },
];

export const DepartmentsPage: React.FC = () => {
  const { currency } = useApp();
  const [departments, setDepartments] =
    useState<DepartmentItem[]>(INITIAL_DEPARTMENTS);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DepartmentItem | null>(null);

  const [name, setName] = useState('');
  const [managerName, setManagerName] = useState('Sarah Tran');
  const [monthlyBudget, setMonthlyBudget] = useState('50000000');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setManagerName('Sarah Tran');
    setMonthlyBudget(currency === 'VND' ? '50000000' : '2000');
    setModalOpen(true);
  };

  const openEdit = (dept: DepartmentItem) => {
    setEditing(dept);
    setName(dept.name);
    setManagerName(dept.managerName);
    setMonthlyBudget(
      String(currency === 'VND' ? dept.monthlyBudgetVnd : dept.monthlyBudgetUsd)
    );
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Department name must be at least 2 characters.');
      return;
    }

    const numericBudget = Math.max(0, Number(monthlyBudget) || 0);
    const vnd =
      currency === 'VND' ? numericBudget : Math.round(numericBudget * 25500);
    const usd =
      currency === 'USD' ? numericBudget : Math.round(numericBudget / 25500);

    if (editing) {
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === editing.id
            ? {
                ...d,
                name: name.trim(),
                managerName,
                monthlyBudgetVnd: vnd,
                monthlyBudgetUsd: usd,
              }
            : d
        )
      );
      toast.success(`Updated department "${name.trim()}"`);
    } else {
      const created: DepartmentItem = {
        id: `DEPT-${String(departments.length + 1).padStart(2, '0')}`,
        name: name.trim(),
        managerName,
        employeeCount: 0,
        expenseCount: 0,
        monthlyBudgetVnd: vnd,
        monthlyBudgetUsd: usd,
        status: 'active',
      };
      setDepartments((prev) => [...prev, created]);
      toast.success(`Created department "${created.name}"`);
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.employeeCount > 0 || deleteTarget.expenseCount > 0) {
      toast.error(
        `Cannot delete "${deleteTarget.name}" because it still has ${deleteTarget.employeeCount} employees and ${deleteTarget.expenseCount} expense records.`
      );
      setDeleteTarget(null);
      return;
    }

    setDepartments((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    toast.success(`Deleted department "${deleteTarget.name}"`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle="Manage organizational departments, assigned managers, and monthly budgets."
        primaryAction={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Create Department
          </Button>
        }
      />

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="h-11 hover:bg-transparent">
              <TableHead>Department Name</TableHead>
              <TableHead>Department Manager</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Monthly Budget</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((dept) => {
              const hasDependencies =
                dept.employeeCount > 0 || dept.expenseCount > 0;
              return (
                <TableRow key={dept.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-[#172B4D]">
                        {dept.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[#64748B]">
                    {dept.managerName}
                  </TableCell>
                  <TableCell className="font-medium">
                    {dept.employeeCount}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(
                      currency === 'VND'
                        ? dept.monthlyBudgetVnd
                        : dept.monthlyBudgetUsd,
                      currency
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge tone={dept.status === 'active' ? 'success' : 'neutral'}>
                      {dept.status === 'active' ? 'Active' : 'Archived'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                        onClick={() => openEdit(dept)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-[#DC5252] hover:bg-[#FEF2F2] hover:text-[#DC5252]"
                        title={
                          hasDependencies
                            ? 'Cannot delete department with linked employees or expenses'
                            : 'Delete department'
                        }
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        onClick={() => setDeleteTarget(dept)}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Department' : 'Create Department'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editing ? 'Save Changes' : 'Create Department'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Department Name"
            requiredMark
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Customer Success"
          />
          <Select
            label="Department Manager"
            value={managerName}
            onChange={(e) => setManagerName(e.target.value)}
            options={[
              { label: 'Sarah Tran', value: 'Sarah Tran' },
              { label: 'Hoang Pham', value: 'Hoang Pham' },
              { label: 'Minh Le', value: 'Minh Le' },
              { label: 'Lan Do', value: 'Lan Do' },
              { label: 'David Bui', value: 'David Bui' },
            ]}
          />
          <Input
            label={`Monthly Budget (${currency})`}
            type="number"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(e.target.value)}
          />
        </form>
      </Modal>

      {/* Delete Confirmation Modal (checks dependencies) */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete Department"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={
                Boolean(deleteTarget) &&
                ((deleteTarget?.employeeCount ?? 0) > 0 ||
                  (deleteTarget?.expenseCount ?? 0) > 0)
              }
              onClick={confirmDelete}
            >
              Confirm Delete
            </Button>
          </>
        }
      >
        {deleteTarget &&
        (deleteTarget.employeeCount > 0 || deleteTarget.expenseCount > 0) ? (
          <div className="rounded-xl border border-[#DC5252]/30 bg-[#FEF2F2] p-4 text-[13.5px] text-[#172B4D]">
            <p className="font-semibold text-[#DC5252]">
              Deletion blocked by dependent records
            </p>
            <p className="mt-1 text-[#64748B]">
              <strong>{deleteTarget.name}</strong> currently has{' '}
              <strong>{deleteTarget.employeeCount}</strong> employees and{' '}
              <strong>{deleteTarget.expenseCount}</strong> expense records. Reassign
              or archive dependent records before deleting.
            </p>
          </div>
        ) : (
          <p className="text-[14px] text-[#64748B]">
            Are you sure you want to permanently delete{' '}
            <strong className="text-[#172B4D]">{deleteTarget?.name}</strong>?
          </p>
        )}
      </Modal>
    </div>
  );
};
