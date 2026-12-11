import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Edit3,
  Eye,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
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
import { useExpenses } from '@/contexts/ExpenseContext';
import {
  DEPARTMENTS,
  EXPENSE_CATEGORIES,
  type ExpenseRecord,
  type ExpenseStatus,
} from '@/types/expense';
import { formatCurrency, formatDate } from '@/utils/format';

export const ExpenseListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();
  const { expenses } = useExpenses();

  const canFilterDepartment = user.role !== 'EMPLOYEE';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'createdAt', desc: true },
  ]);
  const [viewMode, setViewMode] = useState<'ready' | 'loading' | 'error'>('ready');

  const scopedExpenses = useMemo(() => {
    if (user.role === 'EMPLOYEE') {
      return expenses.filter((item) => item.submittedBy === user.fullName);
    }
    return expenses;
  }, [expenses, user.role, user.fullName]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedExpenses.filter((item) => {
      if (
        q &&
        !item.id.toLowerCase().includes(q) &&
        !item.title.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && item.status !== (statusFilter as ExpenseStatus)) {
        return false;
      }
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (
        canFilterDepartment &&
        departmentFilter !== 'ALL' &&
        item.department !== departmentFilter
      ) {
        return false;
      }
      if (dateFrom && item.expenseDate < dateFrom) return false;
      if (dateTo && item.expenseDate > dateTo) return false;
      return true;
    });
  }, [
    scopedExpenses,
    search,
    statusFilter,
    categoryFilter,
    canFilterDepartment,
    departmentFilter,
    dateFrom,
    dateTo,
  ]);

  const hasActiveFilters =
    Boolean(search) ||
    statusFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setDepartmentFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  const columns = useMemo<ColumnDef<ExpenseRecord>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Expense ID',
        cell: ({ row }) => (
          <Link
            to={`/expenses/${row.original.id}`}
            className="font-mono text-[13px] font-semibold text-[#2563EB] hover:underline"
          >
            {row.original.id}
          </Link>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => (
          <div className="max-w-[260px]">
            <Link
              to={`/expenses/${row.original.id}`}
              className="block truncate font-semibold text-[#172B4D] hover:text-[#2563EB]"
            >
              {row.original.title}
            </Link>
            {canFilterDepartment && (
              <span className="text-[12px] text-[#64748B]">
                {row.original.submittedBy} · {row.original.department}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => (
          <span className="text-[#64748B]">{row.original.category}</span>
        ),
      },
      {
        accessorKey: 'expenseDate',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-[#64748B]">
            {formatDate(row.original.expenseDate)}
          </span>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-semibold text-[#172B4D]">
            {formatCurrency(row.original.amount, row.original.currency)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => (
          <span className="text-[#64748B]">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => {
          const canEdit =
            row.original.status === 'draft' || row.original.status === 'rejected';
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Link to={`/expenses/${row.original.id}`}>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Eye className="h-3.5 w-3.5" />}
                >
                  View
                </Button>
              </Link>
              {canEdit && (
                <Link to={`/expenses/${row.original.id}/edit`}>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                </Link>
              )}
            </div>
          );
        },
      },
    ],
    [canFilterDepartment]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 6,
      },
    },
  });

  const simulateRefresh = () => {
    setViewMode('loading');
    setTimeout(() => setViewMode('ready'), 450);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.role === 'EMPLOYEE' ? 'My Expenses' : 'Expense Records'}
        subtitle="Manage and track your expense requests."
        secondaryActions={
          <Button
            variant="outline"
            onClick={simulateRefresh}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Refresh
          </Button>
        }
        primaryAction={
          <Link to="/expenses/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              Create Expense
            </Button>
          </Link>
        }
      />

      {/* Filter Bar */}
      <Card padding="md">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Input
              label="Search Expense"
              placeholder="Search by ID, title, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Draft', value: 'draft' },
              { label: 'Pending', value: 'pending' },
              { label: 'Processing', value: 'processing' },
              { label: 'Approved', value: 'approved' },
              { label: 'Rejected', value: 'rejected' },
            ]}
          />

          <Select
            label="Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { label: 'All Categories', value: 'ALL' },
              ...EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c })),
            ]}
          />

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

        {(canFilterDepartment || hasActiveFilters) && (
          <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3 border-t border-[#E2E8F0] pt-3.5">
            {canFilterDepartment ? (
              <div className="w-full sm:w-64">
                <Select
                  label="Department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  options={[
                    { label: 'All Departments', value: 'ALL' },
                    ...DEPARTMENTS.map((d) => ({ label: d, value: d })),
                  ]}
                />
              </div>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={resetFilters}
                  leftIcon={<X className="h-3.5 w-3.5" />}
                >
                  Clear Filters
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  setViewMode((prev) => (prev === 'error' ? 'ready' : 'error'))
                }
              >
                {viewMode === 'error' ? 'Exit Error Preview' : 'Simulate Error'}
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* States: Loading / Error / Empty / Ready Table */}
      {viewMode === 'loading' ? (
        <TableSkeleton rows={6} columns={7} />
      ) : viewMode === 'error' ? (
        <ErrorState
          message="Unable to load expense records at this moment. Please retry."
          onRetry={() => setViewMode('ready')}
        />
      ) : filteredData.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title={hasActiveFilters ? 'No matching expenses found' : 'No expenses yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords, status, or date range filters.'
              : "You haven't created any expense requests. Start by adding your first expense."
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : '+ Create Expense'}
          onAction={() => {
            if (hasActiveFilters) {
              resetFilters();
            } else {
              navigate('/expenses/create');
            }
          }}
        />
      ) : (
        <>
          {/* Desktop / Tablet TanStack Table */}
          <div className="hidden md:block">
            <TableContainer>
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="h-11 hover:bg-transparent">
                      {headerGroup.headers.map((header) => {
                        const canSort = header.column.getCanSort();
                        return (
                          <TableHead
                            key={header.id}
                            className={
                              header.id === 'actions' ? 'text-right' : undefined
                            }
                          >
                            {canSort ? (
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className="inline-flex items-center gap-1.5 hover:text-[#172B4D] cursor-pointer"
                              >
                                <span>
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                                </span>
                                <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />
                              </button>
                            ) : (
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )
                            )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Pagination
                page={table.getState().pagination.pageIndex + 1}
                totalPages={table.getPageCount()}
                totalItems={filteredData.length}
                pageSize={table.getState().pagination.pageSize}
                onPageChange={(nextPage) => table.setPageIndex(nextPage - 1)}
              />
            </TableContainer>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {table.getRowModel().rows.map(({ original: item }) => (
              <Card key={item.id} padding="sm" className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/expenses/${item.id}`}
                      className="font-mono text-[12px] font-semibold text-[#2563EB]"
                    >
                      {item.id}
                    </Link>
                    <h3 className="text-[14px] font-semibold text-[#172B4D]">
                      {item.title}
                    </h3>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="flex items-center justify-between text-[13px] text-[#64748B]">
                  <span>
                    {item.category} · {formatDate(item.expenseDate)}
                  </span>
                  <span className="font-bold text-[#172B4D]">
                    {formatCurrency(item.amount, item.currency)}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] pt-2.5">
                  <Link to={`/expenses/${item.id}`}>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </Link>
                  {(item.status === 'draft' || item.status === 'rejected') && (
                    <Link to={`/expenses/${item.id}/edit`}>
                      <Button size="sm">Edit</Button>
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
