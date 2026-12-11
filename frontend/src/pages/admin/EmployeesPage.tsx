import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Edit3,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  EmptyState,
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
import { ROLE_LABELS, type UserRole } from '@/types';
import { DEPARTMENTS } from '@/types/expense';
import { formatDate } from '@/utils/format';

interface EmployeeItem {
  id: string;
  fullName: string;
  email: string;
  department: string;
  role: UserRole;
  status: 'active' | 'inactive';
  joinedDate: string;
}

const INITIAL_EMPLOYEES: EmployeeItem[] = [
  {
    id: 'EMP-001',
    fullName: 'Hoang Pham',
    email: 'hoang.pham@techviet.vn',
    department: 'Executive & Operations',
    role: 'COMPANY_ADMIN',
    status: 'active',
    joinedDate: '2025-01-15',
  },
  {
    id: 'EMP-002',
    fullName: 'Sarah Tran',
    email: 'sarah.tran@techviet.vn',
    department: 'Product Engineering',
    role: 'MANAGER',
    status: 'active',
    joinedDate: '2025-03-01',
  },
  {
    id: 'EMP-003',
    fullName: 'Minh Le',
    email: 'minh.le@techviet.vn',
    department: 'Finance & Accounting',
    role: 'ACCOUNTANT',
    status: 'active',
    joinedDate: '2025-04-10',
  },
  {
    id: 'EMP-004',
    fullName: 'Alex Nguyen',
    email: 'alex.nguyen@techviet.vn',
    department: 'Product Engineering',
    role: 'EMPLOYEE',
    status: 'active',
    joinedDate: '2025-06-20',
  },
  {
    id: 'EMP-005',
    fullName: 'Lan Do',
    email: 'lan.do@techviet.vn',
    department: 'Marketing',
    role: 'EMPLOYEE',
    status: 'active',
    joinedDate: '2025-09-05',
  },
  {
    id: 'EMP-006',
    fullName: 'Tuan Vu',
    email: 'tuan.vu@techviet.vn',
    department: 'Sales',
    role: 'EMPLOYEE',
    status: 'inactive',
    joinedDate: '2024-11-12',
  },
];

// Admin may only assign tenant-scoped roles (no platform super-admin escalation)
const ASSIGNABLE_ROLES: UserRole[] = [
  'EMPLOYEE',
  'MANAGER',
  'ACCOUNTANT',
  'COMPANY_ADMIN',
];

const employeeSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Please enter a valid work email.'),
  department: z.string().min(1, 'Department is required.'),
  role: z.enum(['EMPLOYEE', 'MANAGER', 'ACCOUNTANT', 'COMPANY_ADMIN']),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

export const EmployeesPage: React.FC = () => {
  const { user } = useApp();
  const [employees, setEmployees] = useState<EmployeeItem[]>(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeItem | null>(null);
  const [detailEmployee, setDetailEmployee] = useState<EmployeeItem | null>(null);
  const [toggleTarget, setToggleTarget] = useState<EmployeeItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
  });

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      if (
        q &&
        !emp.fullName.toLowerCase().includes(q) &&
        !emp.email.toLowerCase().includes(q) &&
        !emp.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter !== 'ALL' && emp.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && emp.status !== statusFilter) return false;
      return true;
    });
  }, [employees, search, roleFilter, statusFilter]);

  const openAddModal = () => {
    setEditingEmployee(null);
    reset({
      fullName: '',
      email: '',
      department: DEPARTMENTS[0],
      role: 'EMPLOYEE',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (emp: EmployeeItem) => {
    setEditingEmployee(emp);
    reset({
      fullName: emp.fullName,
      email: emp.email,
      department: emp.department,
      role: emp.role,
    });
    setFormModalOpen(true);
  };

  const onSubmitEmployee = (values: EmployeeFormValues) => {
    if (editingEmployee) {
      setEmployees((prev) =>
        prev.map((item) =>
          item.id === editingEmployee.id ? { ...item, ...values } : item
        )
      );
      toast.success(`Updated employee ${values.fullName}`);
    } else {
      const nextId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
      const newEmp: EmployeeItem = {
        id: nextId,
        ...values,
        status: 'active',
        joinedDate: new Date().toISOString().slice(0, 10),
      };
      setEmployees((prev) => [newEmp, ...prev]);
      toast.success(`Added ${values.fullName} to workspace`);
    }
    setFormModalOpen(false);
  };

  const handleToggleStatus = () => {
    if (!toggleTarget) return;
    if (toggleTarget.email.toLowerCase() === user.email.toLowerCase()) {
      toast.error('You cannot deactivate your own active Admin account.');
      setToggleTarget(null);
      return;
    }

    const nextStatus = toggleTarget.status === 'active' ? 'inactive' : 'active';
    setEmployees((prev) =>
      prev.map((item) =>
        item.id === toggleTarget.id ? { ...item, status: nextStatus } : item
      )
    );
    toast.success(
      nextStatus === 'inactive'
        ? `${toggleTarget.fullName} deactivated`
        : `${toggleTarget.fullName} reactivated`
    );
    setToggleTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        subtitle="Manage company team members, department assignments, and tenant-scoped roles."
        primaryAction={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAddModal}>
            Add Employee
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card padding="md">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Input
            label="Search Employee"
            placeholder="Name, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label="Role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { label: 'All Roles', value: 'ALL' },
              ...ASSIGNABLE_ROLES.map((r) => ({ label: ROLE_LABELS[r], value: r })),
            ]}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Active', value: 'active' },
              { label: 'Deactivated', value: 'inactive' },
            ]}
          />
        </div>
      </Card>

      {filteredEmployees.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No employees found"
          description="Try adjusting your search or role filters, or add a new team member."
          actionLabel="Add Employee"
          onAction={openAddModal}
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow className="h-11 hover:bg-transparent">
                <TableHead>Employee Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell className="font-semibold text-[#172B4D]">
                    {emp.fullName}
                  </TableCell>
                  <TableCell className="text-[#64748B]">{emp.email}</TableCell>
                  <TableCell className="text-[#64748B]">
                    {emp.department}
                  </TableCell>
                  <TableCell>
                    <Badge tone="primary">{ROLE_LABELS[emp.role]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge tone={emp.status === 'active' ? 'success' : 'neutral'}>
                      {emp.status === 'active' ? 'Active' : 'Deactivated'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#64748B]">
                    {formatDate(emp.joinedDate)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setDetailEmployee(emp)}
                      >
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                        onClick={() => openEditModal(emp)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className={
                          emp.status === 'active'
                            ? 'text-[#DC5252] hover:bg-[#FEF2F2] hover:text-[#DC5252]'
                            : 'text-[#16A36A] hover:bg-[#ECFDF5] hover:text-[#16A36A]'
                        }
                        leftIcon={
                          emp.status === 'active' ? (
                            <UserX className="h-3.5 w-3.5" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => setToggleTarget(emp)}
                      >
                        {emp.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add / Edit Employee Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
        description="Assign workspace membership within your company tenant scope."
        footer={
          <>
            <Button variant="outline" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(onSubmitEmployee)}>
              {editingEmployee ? 'Save Changes' : 'Add Employee'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" noValidate>
          <Input
            label="Full Name"
            requiredMark
            placeholder="Alex Nguyen"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Email"
            type="email"
            requiredMark
            placeholder="alex.nguyen@techviet.vn"
            error={errors.email?.message}
            {...register('email')}
          />
          <Select
            label="Department"
            requiredMark
            options={[
              ...DEPARTMENTS.map((d) => ({ label: d, value: d })),
              { label: 'Executive & Operations', value: 'Executive & Operations' },
            ]}
            error={errors.department?.message}
            {...register('department')}
          />
          <Select
            label="Role"
            requiredMark
            options={ASSIGNABLE_ROLES.map((r) => ({
              label: ROLE_LABELS[r],
              value: r,
            }))}
            error={errors.role?.message}
            {...register('role')}
          />
          <div className="flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[12px] text-[#64748B]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              Role assignments are strictly scoped to your current company tenant.
              Platform-level privileges cannot be granted from tenant administration.
            </span>
          </div>
        </form>
      </Modal>

      {/* View Employee Details Modal */}
      <Modal
        open={detailEmployee !== null}
        onClose={() => setDetailEmployee(null)}
        title="Employee Details"
        footer={
          <Button variant="outline" onClick={() => setDetailEmployee(null)}>
            Close
          </Button>
        }
      >
        {detailEmployee && (
          <dl className="grid grid-cols-2 gap-4 text-[13.5px]">
            <div>
              <dt className="text-[#64748B]">Employee ID</dt>
              <dd className="mt-1 font-mono font-semibold">{detailEmployee.id}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Status</dt>
              <dd className="mt-1">
                <Badge tone={detailEmployee.status === 'active' ? 'success' : 'neutral'}>
                  {detailEmployee.status === 'active' ? 'Active' : 'Deactivated'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Full Name</dt>
              <dd className="mt-1 font-semibold">{detailEmployee.fullName}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Email</dt>
              <dd className="mt-1">{detailEmployee.email}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Department</dt>
              <dd className="mt-1 font-semibold">{detailEmployee.department}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Role</dt>
              <dd className="mt-1 font-semibold">{ROLE_LABELS[detailEmployee.role]}</dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Deactivate / Activate Confirmation Modal */}
      <Modal
        open={toggleTarget !== null}
        onClose={() => setToggleTarget(null)}
        title={
          toggleTarget?.status === 'active'
            ? 'Deactivate Employee'
            : 'Reactivate Employee'
        }
        description={
          toggleTarget?.status === 'active'
            ? 'Deactivated employees can no longer sign in or submit new expense claims.'
            : 'Restores workspace access for this employee.'
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setToggleTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={toggleTarget?.status === 'active' ? 'danger' : 'primary'}
              onClick={handleToggleStatus}
            >
              {toggleTarget?.status === 'active'
                ? 'Confirm Deactivate'
                : 'Confirm Activate'}
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-[#64748B]">
          Are you sure you want to{' '}
          {toggleTarget?.status === 'active' ? 'deactivate' : 'reactivate'}{' '}
          <strong className="text-[#172B4D]">{toggleTarget?.fullName}</strong> (
          {toggleTarget?.email})?
        </p>
      </Modal>
    </div>
  );
};
