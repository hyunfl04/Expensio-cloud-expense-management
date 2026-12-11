import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  ScanLine,
  ShieldAlert,
  User as UserIcon,
  XCircle,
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
import { useApprovals } from '@/contexts/ApprovalContext';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';

export const ApprovalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useApp();
  const { getApprovalById, approveRequest, rejectRequest } = useApprovals();

  const request = id ? getApprovalById(id) : undefined;

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [approveComment, setApproveComment] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState<string | null>(null);

  if (!request) {
    return (
      <HttpStatusView
        code={404}
        title="Approval Request Not Found"
        description={`No approval request found with ID "${id}".`}
        onBackHome={() => navigate('/approvals')}
      />
    );
  }

  // Business Rule: Employees/Managers cannot self-approve their own request
  const isSelfRequest =
    request.employeeEmail.toLowerCase() === user.email.toLowerCase();
  const canDecide = request.status === 'pending' && !isSelfRequest;

  const handleConfirmApprove = () => {
    approveRequest(request.id, user.fullName, approveComment);
    setApproveModalOpen(false);
    setApproveComment('');
    toast.success(`Request ${request.id} approved`);
  };

  const handleConfirmReject = () => {
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 5) {
      setRejectionError(
        'Rejection reason is mandatory (minimum 5 characters).'
      );
      return;
    }
    setRejectionError(null);
    rejectRequest(request.id, user.fullName, trimmed);
    setRejectModalOpen(false);
    setRejectionReason('');
    toast.error(`Request ${request.id} rejected with documented reason`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${request.id} — ${request.expenseTitle}`}
        subtitle={`Submitted on ${formatDate(request.submittedDate)} by ${request.employeeName}`}
        secondaryActions={
          <Link to="/approvals">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Approvals
            </Button>
          </Link>
        }
        primaryAction={
          canDecide ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="danger"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={() => {
                  setRejectionError(null);
                  setRejectModalOpen(true);
                }}
              >
                Reject
              </Button>
              <Button
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => setApproveModalOpen(true)}
              >
                Approve
              </Button>
            </div>
          ) : undefined
        }
      />

      {isSelfRequest && request.status === 'pending' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] p-4"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
          <div>
            <p className="text-[14px] font-semibold text-[#172B4D]">
              Self-Approval Restricted
            </p>
            <p className="text-[13px] text-[#64748B]">
              Per company policy, you cannot approve or reject your own expense request.
            </p>
          </div>
        </div>
      )}

      {request.status === 'rejected' && request.rejectionReason && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#DC5252]/30 bg-[#FEF2F2] p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC5252]" />
          <div>
            <p className="text-[14px] font-semibold text-[#172B4D]">
              Rejected with Reason
            </p>
            <p className="mt-0.5 text-[13.5px] text-[#64748B]">
              {request.rejectionReason}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Employee Information */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Employee Information</CardTitle>
                <CardDescription>Requester profile and submission details.</CardDescription>
              </div>
              <StatusBadge status={request.status} />
            </CardHeader>

            <dl className="grid gap-4 sm:grid-cols-3 text-[13.5px]">
              <div>
                <dt className="text-[#64748B]">Employee Name</dt>
                <dd className="mt-1 font-semibold text-[#172B4D] inline-flex items-center gap-1.5">
                  <UserIcon className="h-4 w-4 text-[#64748B]" />
                  {request.employeeName}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Department</dt>
                <dd className="mt-1 font-semibold text-[#172B4D] inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#64748B]" />
                  {request.department}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Submitted Date</dt>
                <dd className="mt-1 font-semibold text-[#172B4D] inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#64748B]" />
                  {formatDate(request.submittedDate)}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Expense Information */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Expense Information</CardTitle>
                <CardDescription>Claim breakdown and justification.</CardDescription>
              </div>
            </CardHeader>

            <dl className="grid gap-4 sm:grid-cols-2 text-[13.5px]">
              <div>
                <dt className="text-[#64748B]">Title</dt>
                <dd className="mt-1 font-semibold text-[#172B4D]">
                  {request.expenseTitle}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Category</dt>
                <dd className="mt-1 font-semibold text-[#172B4D]">
                  {request.category}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Requested Amount</dt>
                <dd className="mt-1 text-[20px] font-bold text-[#2563EB]">
                  {formatCurrency(request.amount, request.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Linked Expense ID</dt>
                <dd className="mt-1 font-mono font-semibold text-[#172B4D]">
                  <Link
                    to={`/expenses/${request.expenseId}`}
                    className="text-[#2563EB] hover:underline"
                  >
                    {request.expenseId}
                  </Link>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#64748B]">Description</dt>
                <dd className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[#172B4D]">
                  {request.description}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Supporting Documents */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Supporting Documents</CardTitle>
                <CardDescription>
                  Attached receipt and OCR verification preview.
                </CardDescription>
              </div>
            </CardHeader>

            {request.invoiceFileName ? (
              <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#172B4D]">
                      {request.invoiceFileName}
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      Private S3 receipt attachment
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {request.invoiceId && (
                    <Link to={`/invoices/${request.invoiceId}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<ScanLine className="h-3.5 w-3.5" />}
                      >
                        Invoice Preview
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                    onClick={() =>
                      toast.info(`Downloading ${request.invoiceFileName}...`)
                    }
                  >
                    Download Invoice
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-[13.5px] text-[#64748B]">
                No supporting document attached.
              </p>
            )}
          </Card>
        </div>

        {/* Right: Approval Timeline */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Approval Timeline</CardTitle>
              <CardDescription>
                Step-by-step audit trail for {request.id}.
              </CardDescription>
            </div>
          </CardHeader>

          <ol className="relative ml-3 border-l border-[#E2E8F0] space-y-6 pl-6">
            {request.timeline.map((step) => {
              const isApproved = step.step === 'Approved';
              const isRejected = step.step === 'Rejected';
              return (
                <li key={step.id} className="relative">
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
                    ) : isRejected ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                  </span>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#172B4D]">
                      {step.step}
                    </span>
                    <span className="text-[12px] text-[#64748B]">
                      {formatDateTime(step.timestamp)}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#64748B]">By {step.actor}</p>
                  {step.comment && (
                    <p className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12.5px] text-[#172B4D]">
                      {step.comment}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      {/* Approve Confirmation Modal */}
      <Modal
        open={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="Confirm Expense Approval"
        description="Verify the requested amount and supporting invoice before confirming."
        footer={
          <>
            <Button variant="outline" onClick={() => setApproveModalOpen(false)}>
              Cancel
            </Button>
            <Button
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleConfirmApprove}
            >
              Confirm Approval
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-[14px] text-[#64748B]">
            Approve{' '}
            <strong className="text-[#172B4D]">{request.expenseTitle}</strong>{' '}
            submitted by{' '}
            <strong className="text-[#172B4D]">{request.employeeName}</strong>{' '}
            for{' '}
            <strong className="text-[#172B4D]">
              {formatCurrency(request.amount, request.currency)}
            </strong>
            ?
          </p>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="approve-comment"
              className="text-[13px] font-medium text-[#172B4D]"
            >
              Approval Note (Optional)
            </label>
            <textarea
              id="approve-comment"
              rows={2}
              value={approveComment}
              onChange={(e) => setApproveComment(e.target.value)}
              placeholder="e.g., Approved within Q4 travel budget."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-[13.5px] text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
            />
          </div>
        </div>
      </Modal>

      {/* Reject Modal (Mandatory Reason) */}
      <Modal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Expense Request"
        description="A clear rejection reason is required so the employee can correct and resubmit."
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              leftIcon={<XCircle className="h-4 w-4" />}
              onClick={handleConfirmReject}
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="rejection-reason"
              className="text-[13px] font-medium text-[#172B4D]"
            >
              Rejection Reason <span className="text-[#DC5252]">*</span>
            </label>
            <textarea
              id="rejection-reason"
              rows={3}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (e.target.value.trim().length >= 5) {
                  setRejectionError(null);
                }
              }}
              placeholder="Explain why this expense cannot be approved (e.g., missing itemized receipt or exceeds policy limit)..."
              className={`w-full rounded-lg border bg-white p-3 text-[13.5px] text-[#172B4D] focus:outline-none focus:ring-3 ${
                rejectionError
                  ? 'border-[#DC5252] focus:border-[#DC5252] focus:ring-[#DC5252]/15'
                  : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/15'
              }`}
            />
            {rejectionError && (
              <p className="text-[12px] font-medium text-[#DC5252]">
                {rejectionError}
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
