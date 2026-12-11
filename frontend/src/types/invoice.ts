import type { CurrencyCode } from '@/utils/format';

export type OcrProcessingStatus = 'completed' | 'processing' | 'failed';
export type VerificationStatus = 'verified' | 'needs_review';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface InvoiceFieldConfidence {
  merchant?: number;
  taxCode?: number;
  invoiceNumber?: number;
  invoiceDate?: number;
  subtotal?: number;
  taxAmount?: number;
  totalAmount?: number;
}

export interface InvoiceRecord {
  id: string;
  expenseId: string;
  invoiceNumber: string;
  merchant: string;
  taxCode: string;
  invoiceDate: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  currency: CurrencyCode;
  fileName: string;
  fileType: string;
  s3ObjectKey: string;
  ocrStatus: OcrProcessingStatus;
  verificationStatus: VerificationStatus;
  /** Confidence scores provided by backend OCR engine (omitted when unavailable). */
  fieldConfidence?: InvoiceFieldConfidence;
  potentialDuplicateOf?: string;
  items: InvoiceLineItem[];
}
