import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Save,
  Send,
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
  Input,
  Select,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import { useExpenses } from '@/contexts/ExpenseContext';
import { useInvoices } from '@/contexts/InvoiceContext';
import {
  DEPARTMENTS,
  EXPENSE_CATEGORIES,
  type ExpenseAttachment,
  type ExpenseCategory,
} from '@/types/expense';
import { formatCurrency, formatDate, type CurrencyCode } from '@/utils/format';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

const expenseFormSchema = z.object({
  title: z.string().min(3, 'Expense title must be at least 3 characters.'),
  category: z.enum(EXPENSE_CATEGORIES as [ExpenseCategory, ...ExpenseCategory[]], {
    errorMap: () => ({ message: 'Please select a valid category.' }),
  }),
  amount: z.coerce
    .number({ invalid_type_error: 'Please enter a valid amount.' })
    .positive('Amount must be greater than 0.'),
  currency: z.enum(['VND', 'USD']),
  expenseDate: z.string().min(1, 'Expense date is required.'),
  department: z.string().min(1, 'Department is required.'),
  description: z
    .string()
    .min(5, 'Please provide a brief description (at least 5 characters).'),
});

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CreateExpensePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const navigate = useNavigate();
  const { user, isAuthenticated, currency: defaultCurrency } = useApp();
  const { getExpenseById, createExpense, updateExpense } = useExpenses();
  const { uploadInvoiceToS3 } = useInvoices();

  const existingExpense = id ? getExpenseById(id) : undefined;

  const [attachment, setAttachment] = useState<ExpenseAttachment | undefined>(
    existingExpense?.attachment
  );
  const [uploadProgress, setUploadProgress] = useState<number>(
    existingExpense?.attachment ? 100 : 0
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: existingExpense
      ? {
          title: existingExpense.title,
          category: existingExpense.category,
          amount: existingExpense.amount,
          currency: existingExpense.currency,
          expenseDate: existingExpense.expenseDate,
          department: existingExpense.department,
          description: existingExpense.description,
        }
      : {
          title: '',
          category: 'Travel',
          amount: 0,
          currency: defaultCurrency,
          expenseDate: new Date().toISOString().slice(0, 10),
          department: user.department,
          description: '',
        },
  });

  const watchedValues = watch();

  useEffect(() => {
    if (isEditMode && !existingExpense) {
      toast.error('Expense not found');
      navigate('/expenses');
    }
  }, [isEditMode, existingExpense, navigate]);

  // Business Rule: Approved expenses cannot be edited directly by employee
  if (isEditMode && existingExpense && existingExpense.status === 'approved') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Expense ${existingExpense.id}`}
          subtitle="Approved expenses are locked from direct modification."
          primaryAction={
            <Link to={`/expenses/${existingExpense.id}`}>
              <Button>View Expense Details</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleFileSelected = async (file: File) => {
    setUploadError(null);

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setUploadError('Unsupported file format. Please upload PDF, JPG, or PNG.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File size exceeds 10 MB limit.');
      return;
    }

    setUploadProgress(10);
    setAttachment({
      fileName: file.name,
      fileSizeBytes: file.size,
      fileType: file.type,
    });

    if (isAuthenticated) {
      try {
        await uploadInvoiceToS3(
          existingExpense?.id ?? 'pending-expense',
          file,
          (pct) => setUploadProgress(pct)
        );
        toast.success(`Uploaded ${file.name} to S3 & triggered OCR`);
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data
            ?.message ??
          (err as { message?: string })?.message ??
          'Failed to upload invoice to S3.';
        setUploadError(message);
        setUploadProgress(0);
      }
      return;
    }

    // Simulate S3 presigned URL upload progress
    let progress = 25;
    const timer = window.setInterval(() => {
      progress += 25;
      if (progress >= 100) {
        window.clearInterval(timer);
        setUploadProgress(100);
        toast.success(`Uploaded ${file.name} to secure storage`);
      } else {
        setUploadProgress(progress);
      }
    }, 150);
  };

  const onSave = async (values: ExpenseFormValues, submitImmediately: boolean) => {
    if (submitImmediately && !attachment) {
      setUploadError('Please attach an invoice or receipt before submitting for approval.');
      toast.error('Receipt attachment is required to submit for approval.');
      return;
    }

    const payload = {
      ...values,
      currency: values.currency as CurrencyCode,
      attachment,
      submitImmediately,
      submittedBy: user.fullName,
    };

    if (isEditMode && existingExpense) {
      updateExpense(existingExpense.id, payload);
      toast.success(
        submitImmediately
          ? `Expense ${existingExpense.id} resubmitted for approval`
          : `Expense ${existingExpense.id} saved as draft`
      );
      navigate(`/expenses/${existingExpense.id}`);
      return;
    }

    const created = createExpense(payload);
    toast.success(
      submitImmediately
        ? `Expense ${created.id} submitted for approval`
        : `Expense ${created.id} saved as draft`
    );
    navigate(`/expenses/${created.id}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEditMode ? `Edit Expense ${existingExpense?.id}` : 'Create Expense'}
        subtitle="Fill in expense details and attach your supporting invoice or receipt."
        secondaryActions={
          <Link to="/expenses">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to List
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Main Form (Sections A, B, C) */}
        <form className="lg:col-span-8 space-y-6" noValidate>
          {/* Section A: Expense Information */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>A. Expense Information</CardTitle>
                <CardDescription>
                  Provide accurate details for approval and accounting records.
                </CardDescription>
              </div>
              <Badge tone="primary">Required</Badge>
            </CardHeader>

            <div className="space-y-4">
              <Input
                label="Expense Title"
                requiredMark
                placeholder="e.g., Hanoi Client Visit — Flight & Hotel"
                error={errors.title?.message}
                {...register('title')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Category"
                  requiredMark
                  options={EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }))}
                  error={errors.category?.message}
                  {...register('category')}
                />

                <Select
                  label="Department"
                  requiredMark
                  options={DEPARTMENTS.map((d) => ({ label: d, value: d }))}
                  error={errors.department?.message}
                  {...register('department')}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Amount"
                  type="number"
                  step="any"
                  requiredMark
                  placeholder="0"
                  error={errors.amount?.message}
                  {...register('amount')}
                />

                <Select
                  label="Currency"
                  requiredMark
                  options={[
                    { label: 'VND (₫)', value: 'VND' },
                    { label: 'USD ($)', value: 'USD' },
                  ]}
                  error={errors.currency?.message}
                  {...register('currency')}
                />

                <Input
                  label="Expense Date"
                  type="date"
                  requiredMark
                  error={errors.expenseDate?.message}
                  {...register('expenseDate')}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="expense-description"
                  className="text-[13px] font-medium text-[#172B4D]"
                >
                  Description <span className="text-[#DC5252]">*</span>
                </label>
                <textarea
                  id="expense-description"
                  rows={3}
                  placeholder="Describe the business purpose, attendees, or project code..."
                  className={`w-full rounded-lg border bg-white p-3.5 text-[14px] text-[#172B4D] placeholder:text-[#94A3B8] focus:outline-none focus:ring-3 ${
                    errors.description
                      ? 'border-[#DC5252] focus:border-[#DC5252] focus:ring-[#DC5252]/15'
                      : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/15'
                  }`}
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-[12px] font-medium text-[#DC5252]">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* Section B: Invoice / Receipt Upload */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>B. Invoice / Receipt</CardTitle>
                <CardDescription>
                  Upload receipt via secure presigned storage (PDF, JPG, PNG · max 10 MB).
                </CardDescription>
              </div>
            </CardHeader>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.target.value = '';
              }}
            />

            {!attachment ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelected(file);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? 'border-[#2563EB] bg-[#EFF6FF]'
                    : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#2563EB]/60'
                }`}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Drag & drop your invoice or receipt here
                </p>
                <p className="mt-1 text-[13px] text-[#64748B]">
                  Supports PDF, PNG, and JPEG up to 10 MB
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse Files
                </Button>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#172B4D]">
                        {attachment.fileName}
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        {formatFileSize(attachment.fileSizeBytes)} · {attachment.fileType}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-[#DC5252] hover:bg-[#FEF2F2] hover:text-[#DC5252]"
                    leftIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => {
                      setAttachment(undefined);
                      setUploadProgress(0);
                    }}
                  >
                    Remove
                  </Button>
                </div>

                {/* Upload progress */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#16A36A]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {uploadProgress >= 100
                        ? 'Uploaded to S3 bucket'
                        : 'Uploading to S3...'}
                    </span>
                    <span className="font-semibold text-[#172B4D]">
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className="h-full rounded-full bg-[#16A36A] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {uploadError && (
              <p className="mt-2.5 text-[12px] font-medium text-[#DC5252]">
                {uploadError}
              </p>
            )}
          </Card>

          {/* Section C: Submission Actions */}
          <Card>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-[15px] font-semibold text-[#172B4D]">
                  C. Submission
                </h3>
                <p className="text-[13px] text-[#64748B]">
                  Save as draft to edit later, or submit directly to your manager.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  loading={isSubmitting}
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={handleSubmit((vals) => onSave(vals, false))}
                >
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  loading={isSubmitting}
                  leftIcon={<Send className="h-4 w-4" />}
                  onClick={handleSubmit((vals) => onSave(vals, true))}
                >
                  Submit for Approval
                </Button>
              </div>
            </div>
          </Card>
        </form>

        {/* Right Sticky Expense Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[94px]">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Expense Summary</CardTitle>
                <CardDescription>Live request overview</CardDescription>
              </div>
            </CardHeader>

            <div className="space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Title</span>
                <span className="max-w-[180px] truncate font-medium text-[#172B4D]">
                  {watchedValues.title || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Category</span>
                <span className="font-medium text-[#172B4D]">
                  {watchedValues.category}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Department</span>
                <span className="font-medium text-[#172B4D]">
                  {watchedValues.department}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Expense date</span>
                <span className="font-medium text-[#172B4D]">
                  {watchedValues.expenseDate
                    ? formatDate(watchedValues.expenseDate)
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Receipt</span>
                <span className="max-w-[180px] truncate font-medium text-[#172B4D]">
                  {attachment ? attachment.fileName : 'Not attached'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[14px] font-semibold text-[#172B4D]">
                  Total amount
                </span>
                <span className="text-[20px] font-bold text-[#2563EB]">
                  {formatCurrency(
                    Number(watchedValues.amount) || 0,
                    watchedValues.currency
                  )}
                </span>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};
