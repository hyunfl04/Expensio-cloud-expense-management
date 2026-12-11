import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  RefreshCw,
  Save,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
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
  HttpStatusView,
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
import { InvoiceScanAnimation } from '@/components/three';
import { useInvoices } from '@/contexts/InvoiceContext';
import { formatCurrency, formatDate } from '@/utils/format';

const ConfidencePill: React.FC<{ score?: number }> = ({ score }) => {
  // Per spec: Only display confidence if backend OCR actually returned a score; never fabricate.
  if (score === undefined) return null;

  const tone =
    score >= 90 ? 'success' : score >= 80 ? 'warning' : 'danger';

  return <Badge tone={tone}>{score}% OCR confidence</Badge>;
};

export const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getInvoiceById,
    updateInvoiceData,
    markInvoiceVerified,
    reprocessInvoiceOcr,
  } = useInvoices();

  const invoice = id ? getInvoiceById(id) : undefined;

  const [zoom, setZoom] = useState(100);
  const [editing, setEditing] = useState(false);
  const [formState, setFormState] = useState({
    merchant: invoice?.merchant ?? '',
    taxCode: invoice?.taxCode ?? '',
    invoiceNumber: invoice?.invoiceNumber ?? '',
    invoiceDate: invoice?.invoiceDate ?? '',
    subtotal: invoice?.subtotal ?? 0,
    taxAmount: invoice?.taxAmount ?? 0,
    totalAmount: invoice?.totalAmount ?? 0,
  });

  useEffect(() => {
    if (!invoice) return;
    setFormState({
      merchant: invoice.merchant,
      taxCode: invoice.taxCode,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      subtotal: invoice.subtotal,
      taxAmount: invoice.taxAmount,
      totalAmount: invoice.totalAmount,
    });
  }, [invoice]);

  if (!invoice) {
    return (
      <HttpStatusView
        code={404}
        title="Invoice Not Found"
        description={`No invoice record found for "${id}".`}
        onBackHome={() => navigate('/invoices')}
      />
    );
  }

  const handleSaveEdits = () => {
    updateInvoiceData(invoice.id, {
      merchant: formState.merchant.trim() || invoice.merchant,
      taxCode: formState.taxCode.trim(),
      invoiceNumber: formState.invoiceNumber.trim() || invoice.invoiceNumber,
      invoiceDate: formState.invoiceDate || invoice.invoiceDate,
      subtotal: Number(formState.subtotal) || 0,
      taxAmount: Number(formState.taxAmount) || 0,
      totalAmount: Number(formState.totalAmount) || 0,
    });
    setEditing(false);
    toast.success('Updated extracted invoice fields');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`OCR Review — ${invoice.id}`}
        subtitle={`Linked Expense: ${invoice.expenseId} · File: ${invoice.fileName}`}
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/invoices">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Invoices
              </Button>
            </Link>
            <Button
              variant="outline"
              loading={invoice.ocrStatus === 'processing'}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => {
                reprocessInvoiceOcr(invoice.id);
                toast.info('Reprocessing document with Amazon Textract...');
              }}
            >
              Reprocess OCR
            </Button>
          </div>
        }
        primaryAction={
          invoice.verificationStatus === 'verified' ? (
            <Badge tone="success" className="px-3.5 py-2 text-[13px]">
              <CheckCircle2 className="h-4 w-4" />
              Verified by Accountant
            </Badge>
          ) : (
            <Button
              leftIcon={<ShieldCheck className="h-4 w-4" />}
              onClick={() => {
                if (editing) handleSaveEdits();
                markInvoiceVerified(invoice.id);
                toast.success(`Invoice ${invoice.id} marked as Verified`);
              }}
            >
              Mark as Verified
            </Button>
          )
        }
      />

      {/* Potential Duplicate Warning (Accountant verifies manually) */}
      {invoice.potentialDuplicateOf && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="text-[14px] font-semibold text-[#172B4D]">
                Potential Duplicate Invoice Detected
              </p>
              <p className="text-[13px] text-[#64748B]">
                Invoice number <strong>{invoice.invoiceNumber}</strong>, merchant{' '}
                <strong>{invoice.merchant}</strong>, and date{' '}
                <strong>{formatDate(invoice.invoiceDate)}</strong> match{' '}
                <Link
                  to={`/invoices/${invoice.potentialDuplicateOf}`}
                  className="font-semibold text-[#2563EB] underline"
                >
                  {invoice.potentialDuplicateOf}
                </Link>
                . Please verify manually before approving.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Split-Screen 2-Column OCR Review */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT – Document Preview */}
        <Card className="lg:col-span-5" padding="none">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0 text-[#2563EB]" />
              <span className="truncate text-[14px] font-semibold text-[#172B4D]">
                Document Preview
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(80, z - 10))}
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-11 text-center text-[12px] font-semibold text-[#172B4D]">
                {zoom}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(130, z + 10))}
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() =>
                  toast.info(`Downloading ${invoice.fileName} via presigned URL`)
                }
              >
                PDF
              </Button>
            </div>
          </div>

          <div className="relative bg-[#EEF2F7] p-5 overflow-auto max-h-[680px]">
            <InvoiceScanAnimation active={invoice.ocrStatus === 'processing'} />
            <div
              className="mx-auto rounded-lg border border-[#CBD5E1] bg-white p-6 shadow-md transition-transform origin-top"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="text-[16px] font-bold uppercase tracking-wide text-[#163A63]">
                    {invoice.merchant}
                  </p>
                  <p className="mt-1 text-[12px] text-[#64748B]">
                    Tax Code: {invoice.taxCode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] font-semibold text-[#2563EB]">
                    INVOICE
                  </p>
                  <p className="font-mono text-[13px] font-bold text-[#172B4D]">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Date: {formatDate(invoice.invoiceDate)}
                  </p>
                </div>
              </div>

              <div className="my-4 space-y-2">
                <div className="grid grid-cols-12 text-[11px] font-semibold uppercase text-[#64748B] border-b border-[#E2E8F0] pb-1.5">
                  <span className="col-span-6">Item</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-4 text-right">Total</span>
                </div>
                {invoice.items.length > 0 ? (
                  invoice.items.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 text-[12px] text-[#172B4D] py-1"
                    >
                      <span className="col-span-6 pr-2">{item.description}</span>
                      <span className="col-span-2 text-right">{item.quantity}</span>
                      <span className="col-span-4 text-right font-medium">
                        {formatCurrency(item.lineTotal, invoice.currency)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-4 text-center text-[12px] text-[#64748B]">
                    Document preview rendering ({invoice.fileName})
                  </p>
                )}
              </div>

              <div className="border-t border-[#E2E8F0] pt-3 space-y-1.5 text-[12.5px]">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>Tax Amount</span>
                  <span>{formatCurrency(invoice.taxAmount, invoice.currency)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-[14px] font-bold text-[#172B4D]">
                  <span>Total</span>
                  <span>{formatCurrency(invoice.totalAmount, invoice.currency)}</span>
                </div>
              </div>

              <p className="mt-5 border-t border-dashed border-[#CBD5E1] pt-3 text-center font-mono text-[10.5px] text-[#94A3B8]">
                S3 Key: {invoice.s3ObjectKey}
              </p>
            </div>
          </div>
        </Card>

        {/* RIGHT – Extracted OCR Data & Line Items */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <CardTitle>Extracted OCR Data</CardTitle>
                  <StatusBadge
                    status={
                      invoice.ocrStatus === 'completed'
                        ? 'approved'
                        : invoice.ocrStatus === 'processing'
                        ? 'processing'
                        : 'failed'
                    }
                  />
                  <StatusBadge status={invoice.verificationStatus} />
                </div>
                <CardDescription>
                  Review or adjust fields extracted by Amazon Textract before verification.
                </CardDescription>
              </div>

              {editing ? (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Save className="h-3.5 w-3.5" />}
                    onClick={handleSaveEdits}
                  >
                    Confirm Data
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                  onClick={() => setEditing(true)}
                >
                  Edit Extracted Data
                </Button>
              )}
            </CardHeader>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Input
                  label="Merchant Name"
                  value={formState.merchant}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, merchant: e.target.value }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.merchant} />
              </div>

              <div className="space-y-1">
                <Input
                  label="Tax Code"
                  value={formState.taxCode}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, taxCode: e.target.value }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.taxCode} />
              </div>

              <div className="space-y-1">
                <Input
                  label="Invoice Number"
                  value={formState.invoiceNumber}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, invoiceNumber: e.target.value }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.invoiceNumber} />
              </div>

              <div className="space-y-1">
                <Input
                  label="Invoice Date"
                  type="date"
                  value={formState.invoiceDate}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, invoiceDate: e.target.value }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.invoiceDate} />
              </div>

              <div className="space-y-1">
                <Input
                  label={`Subtotal (${invoice.currency})`}
                  type="number"
                  step="any"
                  value={formState.subtotal}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      subtotal: Number(e.target.value),
                    }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.subtotal} />
              </div>

              <div className="space-y-1">
                <Input
                  label={`Tax Amount (${invoice.currency})`}
                  type="number"
                  step="any"
                  value={formState.taxAmount}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      taxAmount: Number(e.target.value),
                    }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.taxAmount} />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <Input
                  label={`Total Amount (${invoice.currency})`}
                  type="number"
                  step="any"
                  value={formState.totalAmount}
                  disabled={!editing}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      totalAmount: Number(e.target.value),
                    }))
                  }
                />
                <ConfidencePill score={invoice.fieldConfidence?.totalAmount} />
              </div>
            </div>
          </Card>

          {/* Invoice Items Table */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Invoice Line Items</CardTitle>
                <CardDescription>
                  Extracted products and services from this invoice.
                </CardDescription>
              </div>
            </CardHeader>

            {invoice.items.length === 0 ? (
              <p className="text-[13.5px] text-[#64748B]">
                No line items extracted yet. Run Reprocess OCR or enter totals manually.
              </p>
            ) : (
              <TableContainer className="border-0">
                <Table>
                  <TableHeader>
                    <TableRow className="h-11 hover:bg-transparent">
                      <TableHead>Description</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead className="text-right">Line Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {item.description}
                        </TableCell>
                        <TableCell className="text-[#64748B]">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-[#64748B]">
                          {formatCurrency(item.unitPrice, invoice.currency)}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(item.lineTotal, invoice.currency)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
