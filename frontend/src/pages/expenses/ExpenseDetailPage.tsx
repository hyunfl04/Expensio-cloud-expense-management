import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileText,
  RotateCcw,
  ScanLine,
  Send,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  HttpStatusView,
  Modal,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';

export const ExpenseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useApp();
  const {
    getExpenseById,
    submitExpense,
    withdrawExpense,
    deleteExpense,
  } = useExpenses();

  const expense = id ? getExpenseById(id) : undefined;

  const [confirmAction, setConfirmAction] = useState<
    'submit' | 'withdraw' | 'delete' | null
  >(null);

  if (!expense) {
    return (
      <HttpStatusView
        code={404}
        title="Expense Not Found"
        description={`We could not find an expense record with ID "${id}".`}
        onBackHome={() => navigate('/expenses')}
      />
    );
  }

  const handleConfirm = () => {
    if (confirmAction === 'submit') {
      if (!expense.attachment) {
        toast.error('Please attach a receipt before submitting.');
        setConfirmAction(null);
        return;
      }
      submitExpense(expense.id, user.fullName);
      toast.success(`Expense ${expense.id} submitted for approval`);
    } else if (confirmAction === 'withdraw') {
      withdrawExpense(expense.id, user.fullName);
      toast.info(`Expense ${expense.id} withdrawn back to draft`);
    } else if (confirmAction === 'delete') {
      deleteExpense(expense.id);
      toast.success(`Draft expense ${expense.id} deleted`);
      navigate('/expenses');
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${expense.id} — ${expense.title}`}
        subtitle={`Submitted by ${expense.submittedBy} · ${expense.department}`}
        secondaryActions={
          <Link to="/expenses">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Expenses
            </Button>
          </Link>
        }
        primaryAction={
          expense.status === 'draft' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmAction('delete')}
              >
                Delete
              </Button>
              <Link to={`/expenses/${expense.id}/edit`}>
                <Button variant="outline" leftIcon={<Edit3 className="h-4 w-4" />}>
                  Edit
                </Button>
              </Link>
              <Button
                leftIcon={<Send className="h-4 w-4" />}
                onClick={() => setConfirmAction('submit')}
              >
                Submit
              </Button>
            </div>
          ) : expense.status === 'pending' ? (
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={() => setConfirmAction('withdraw')}
            >
              Withdraw Request
            </Button>
          ) : expense.status === 'rejected' ? (
            <Link to={`/expenses/${expense.id}/edit`}>
              <Button leftIcon={<Edit3 className="h-4 w-4" />}>
                Edit and Resubmit
              </Button>
            </Link>
          ) : undefined
        }
      />

      {/* Rejection Reason Banner */}
      {expense.status === 'rejected' && expense.rejectionReason && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#DC5252]/30 bg-[#FEF2F2] p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC5252]" />
          <div>
            <p className="text-[14px] font-semibold text-[#172B4D]">
              Rejection Reason
            </p>
            <p className="mt-0.5 text-[13.5px] text-[#64748B]">
              {expense.rejectionReason}
            </p>
          </div>
        </div>
      )}

      {/* Expense Overview Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="md">
          <p className="text-[12px] font-medium text-[#64748B]">Total Amount</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#172B4D]">
            {formatCurrency(expense.amount, expense.currency)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-[12px] font-medium text-[#64748B]">Current Status</p>
          <div className="mt-2">
            <StatusBadge status={expense.status} />
          </div>
        </Card>
        <Card padding="md">
          <p className="text-[12px] font-medium text-[#64748B]">Expense Date</p>
          <p className="mt-1.5 text-[16px] font-semibold text-[#172B4D]">
            {formatDate(expense.expenseDate)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-[12px] font-medium text-[#64748B]">Category</p>
          <p className="mt-1.5 text-[16px] font-semibold text-[#172B4D]">
            {expense.category}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Expense Information + Invoice Attachment */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Expense Information</CardTitle>
                <CardDescription>Submitted request attributes and notes.</CardDescription>
              </div>
            </CardHeader>

            <dl className="grid gap-4 sm:grid-cols-2 text-[13.5px]">
              <div>
                <dt className="text-[#64748B]">Requester</dt>
                <dd className="mt-1 font-semibold text-[#172B4D] inline-flex items-center gap-1.5">
                  <UserIcon className="h-4 w-4 text-[#64748B]" />
                  {expense.submittedBy}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Department</dt>
                <dd className="mt-1 font-semibold text-[#172B4D]">
                  {expense.department}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Currency</dt>
                <dd className="mt-1 font-semibold text-[#172B4D]">
                  {expense.currency}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Created At</dt>
                <dd className="mt-1 font-semibold text-[#172B4D] inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#64748B]" />
                  {formatDateTime(expense.createdAt)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#64748B]">Business Purpose / Description</dt>
                <dd className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[#172B4D]">
                  {expense.description}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Invoice Attachment</CardTitle>
                <CardDescription>
                  Stored securely on Amazon S3 with presigned download access.
                </CardDescription>
              </div>
            </CardHeader>

            {expense.attachment ? (
              <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#172B4D]">
                      {expense.attachment.fileName}
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      {(expense.attachment.fileSizeBytes / 1024).toFixed(1)} KB ·{' '}
                      {expense.attachment.fileType}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {expense.attachment.invoiceId && (
                    <Link to={`/invoices/${expense.attachment.invoiceId}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<ScanLine className="h-3.5 w-3.5" />}
                      >
                        OCR Review
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                    onClick={() =>
                      toast.info(
                        `Generated temporary presigned URL for ${expense.attachment?.fileName}`
                      )
                    }
                  >
                    Download
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-[13.5px] text-[#64748B]">
                No receipt attached yet. Edit this draft to attach a supporting invoice.
              </p>
            )}
          </Card>
        </div>

        {/* Right: Approval Timeline & Activity History */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Approval Timeline & Activity</CardTitle>
              <CardDescription>
                Chronological trace of actions on {expense.id}.
              </CardDescription>
            </div>
          </CardHeader>

          <ol className="relative ml-3 border-l border-[#E2E8F0] space-y-6 pl-6">
            {expense.timeline.map((event) => {
              const isApproved = event.step === 'Approved';
              const isRejected = event.step === 'Rejected';
              return (
                <li key={event.id} className="relative">
                  <span
                    className={`absolute -left-[33px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-xs ${
                      isApproved
                        ? 'bg-[#16A36A] text-white'
                        : isRejected
                        ? 'bg-[#DC5252] text-white'
                        : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    {isApproved ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                  </span>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#172B4D]">
                      {event.step}
                    </span>
                    <span className="text-[12px] text-[#64748B]">
                      {formatDateTime(event.timestamp)}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#64748B]">By {event.actor}</p>
                  {event.comment && (
                    <p className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12.5px] text-[#172B4D]">
                      {event.comment}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === 'delete'
            ? 'Delete Draft Expense'
            : confirmAction === 'withdraw'
            ? 'Withdraw Expense Request'
            : 'Submit Expense for Approval'
        }
        description={
          confirmAction === 'delete'
            ? 'This draft expense will be permanently removed.'
            : confirmAction === 'withdraw'
            ? 'Withdrawing moves this request back to Draft so you can edit it.'
            : 'Your manager will be notified to review and approve this expense.'
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmAction === 'delete' ? 'danger' : 'primary'}
              onClick={handleConfirm}
            >
              {confirmAction === 'delete'
                ? 'Delete Draft'
                : confirmAction === 'withdraw'
                ? 'Confirm Withdraw'
                : 'Confirm Submit'}
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-[#64748B]">
          Expense:{' '}
          <strong className="text-[#172B4D]">
            {expense.id} – {expense.title}
          </strong>{' '}
          ({formatCurrency(expense.amount, expense.currency)})
        </p>
      </Modal>
    </div>
  );
};
