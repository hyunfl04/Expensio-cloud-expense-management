import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  FileText,
  ScanLine,
  Search,
  UploadCloud,
  X,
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
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { InvoiceOcrShimmer } from '@/components/three';
import { useInvoices } from '@/contexts/InvoiceContext';
import type { BusinessStatus } from '@/types';
import type { OcrProcessingStatus } from '@/types/invoice';
import { formatCurrency, formatDate } from '@/utils/format';

function mapOcrStatusToBadge(status: OcrProcessingStatus): BusinessStatus {
  if (status === 'completed') return 'approved';
  if (status === 'processing') return 'processing';
  return 'failed';
}

export const InvoiceListPage: React.FC = () => {
  const navigate = useNavigate();
  const { invoices, uploadNewInvoice } = useInvoices();

  const [merchantSearch, setMerchantSearch] = useState('');
  const [ocrFilter, setOcrFilter] = useState('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredInvoices = useMemo(() => {
    const q = merchantSearch.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (
        q &&
        !inv.merchant.toLowerCase().includes(q) &&
        !inv.invoiceNumber.toLowerCase().includes(q) &&
        !inv.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (ocrFilter !== 'ALL' && inv.ocrStatus !== ocrFilter) return false;
      if (
        verificationFilter !== 'ALL' &&
        inv.verificationStatus !== verificationFilter
      ) {
        return false;
      }
      if (dateFrom && inv.invoiceDate < dateFrom) return false;
      if (dateTo && inv.invoiceDate > dateTo) return false;
      return true;
    });
  }, [invoices, merchantSearch, ocrFilter, verificationFilter, dateFrom, dateTo]);

  const hasFilters =
    Boolean(merchantSearch) ||
    ocrFilter !== 'ALL' ||
    verificationFilter !== 'ALL' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const resetFilters = () => {
    setMerchantSearch('');
    setOcrFilter('ALL');
    setVerificationFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  const handleUploadFile = (file: File) => {
    const valid = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
    if (!valid) {
      toast.error('Please upload a PDF, JPG, or PNG file.');
      return;
    }
    const created = uploadNewInvoice(file.name, file.type);
    setUploadModalOpen(false);
    toast.success(`Uploaded ${file.name}. Amazon Textract OCR started.`);
    navigate(`/invoices/${created.id}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices & OCR"
        subtitle="Inspect uploaded receipts, verify Amazon Textract fields, and detect duplicates."
        primaryAction={
          <Button
            leftIcon={<UploadCloud className="h-4 w-4" />}
            onClick={() => setUploadModalOpen(true)}
          >
            Upload Invoice
          </Button>
        }
      />

      {/* Filters */}
      <Card padding="md">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="Merchant or Invoice #"
            placeholder="Search merchant, INV-..."
            value={merchantSearch}
            onChange={(e) => setMerchantSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <Select
            label="OCR Status"
            value={ocrFilter}
            onChange={(e) => setOcrFilter(e.target.value)}
            options={[
              { label: 'All OCR Statuses', value: 'ALL' },
              { label: 'Completed', value: 'completed' },
              { label: 'Processing', value: 'processing' },
              { label: 'Failed', value: 'failed' },
            ]}
          />

          <Select
            label="Verification Status"
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            options={[
              { label: 'All Verification', value: 'ALL' },
              { label: 'Verified', value: 'verified' },
              { label: 'Needs Review', value: 'needs_review' },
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

        {hasFilters && (
          <div className="mt-3 flex justify-end border-t border-[#E2E8F0] pt-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={resetFilters}
              leftIcon={<X className="h-3.5 w-3.5" />}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </Card>

      {/* Invoice Table / Empty State */}
      {filteredInvoices.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No invoices match your filters"
          description="Try clearing your search filters or upload a new invoice for OCR extraction."
          actionLabel={hasFilters ? 'Reset Filters' : 'Upload Invoice'}
          onAction={() => {
            if (hasFilters) {
              resetFilters();
            } else {
              setUploadModalOpen(true);
            }
          }}
        />
      ) : (
        <>
          <div className="hidden lg:block">
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow className="h-11 hover:bg-transparent">
                    <TableHead>Invoice Number</TableHead>
                    <TableHead>Merchant</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Tax Code</TableHead>
                    <TableHead>Subtotal</TableHead>
                    <TableHead>Tax</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>OCR Status</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((inv) => (
                    <TableRow key={inv.id} className="relative">
                      <TableCell>
                        <Link
                          to={`/invoices/${inv.id}`}
                          className="font-mono text-[13px] font-semibold text-[#2563EB] hover:underline"
                        >
                          {inv.invoiceNumber}
                        </Link>
                        {inv.potentialDuplicateOf && (
                          <div className="mt-1">
                            <Badge tone="warning">
                              <AlertTriangle className="h-3 w-3" />
                              Possible Duplicate
                            </Badge>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold text-[#172B4D]">
                        {inv.merchant}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatDate(inv.invoiceDate)}
                      </TableCell>
                      <TableCell className="font-mono text-[12.5px] text-[#64748B]">
                        {inv.taxCode}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatCurrency(inv.subtotal, inv.currency)}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {formatCurrency(inv.taxAmount, inv.currency)}
                      </TableCell>
                      <TableCell className="font-semibold text-[#172B4D]">
                        {formatCurrency(inv.totalAmount, inv.currency)}
                      </TableCell>
                      <TableCell className="relative overflow-hidden">
                        {inv.ocrStatus === 'processing' && (
                          <InvoiceOcrShimmer className="rounded-md" />
                        )}
                        <span className="relative z-[1] inline-flex">
                          <StatusBadge status={mapOcrStatusToBadge(inv.ocrStatus)} />
                        </span>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={inv.verificationStatus} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Link to={`/invoices/${inv.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<ScanLine className="h-3.5 w-3.5" />}
                          >
                            Review OCR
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
            {filteredInvoices.map((inv) => (
              <Card key={inv.id} padding="md" className="relative space-y-3 overflow-hidden">
                {inv.ocrStatus === 'processing' && <InvoiceOcrShimmer />}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/invoices/${inv.id}`}
                      className="font-mono text-[13px] font-semibold text-[#2563EB]"
                    >
                      {inv.invoiceNumber}
                    </Link>
                    <h3 className="text-[15px] font-semibold text-[#172B4D]">
                      {inv.merchant}
                    </h3>
                  </div>
                  <StatusBadge status={inv.verificationStatus} />
                </div>

                {inv.potentialDuplicateOf && (
                  <Badge tone="warning">
                    <AlertTriangle className="h-3 w-3" />
                    Possible duplicate of {inv.potentialDuplicateOf}
                  </Badge>
                )}

                <div className="flex items-center justify-between text-[13px] text-[#64748B]">
                  <span>{formatDate(inv.invoiceDate)}</span>
                  <span className="text-[15px] font-bold text-[#172B4D]">
                    {formatCurrency(inv.totalAmount, inv.currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                  <StatusBadge status={mapOcrStatusToBadge(inv.ocrStatus)} />
                  <Link to={`/invoices/${inv.id}`}>
                    <Button size="sm" variant="outline">
                      Review OCR
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Upload Invoice Modal */}
      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Invoice for OCR"
        description="Files are uploaded via presigned URL to private S3 and parsed with Amazon Textract."
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUploadFile(file);
            e.target.value = '';
          }}
        />
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="text-[14px] font-semibold text-[#172B4D]">
            Select a receipt or invoice document
          </p>
          <p className="mt-1 text-[12.5px] text-[#64748B]">
            PDF, JPG, or PNG · single-page receipt recommended for Textract OCR
          </p>
          <Button
            className="mt-4"
            onClick={() => fileInputRef.current?.click()}
          >
            Choose File & Run OCR
          </Button>
        </div>
      </Modal>
    </div>
  );
};
