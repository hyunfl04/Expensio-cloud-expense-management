import React, { createContext, useContext, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { expensioApi } from '@/services/endpoints';
import type { InvoiceRecord } from '@/types/invoice';

export interface UpdateInvoiceOcrPayload {
  merchant: string;
  taxCode: string;
  invoiceNumber: string;
  invoiceDate: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
}

interface InvoiceContextValue {
  invoices: InvoiceRecord[];
  getInvoiceById: (id: string) => InvoiceRecord | undefined;
  updateInvoiceData: (id: string, payload: UpdateInvoiceOcrPayload) => void;
  markInvoiceVerified: (id: string) => void;
  reprocessInvoiceOcr: (id: string) => void;
  uploadNewInvoice: (fileName: string, fileType: string) => InvoiceRecord;
  uploadInvoiceToS3: (
    expenseId: string,
    file: File,
    onProgress?: (pct: number) => void
  ) => Promise<InvoiceRecord>;
}

const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'INV-001',
    expenseId: 'EX-0041',
    invoiceNumber: 'INV-2026-001',
    merchant: 'ABC Store',
    taxCode: '0314567890',
    invoiceDate: '2026-12-05',
    subtotal: 2800000,
    taxAmount: 260000,
    totalAmount: 3060000,
    currency: 'VND',
    fileName: 'INV-001-abc-store.pdf',
    fileType: 'application/pdf',
    s3ObjectKey: 'tenants/t1/invoices/9f8c2a-inv001.pdf',
    ocrStatus: 'completed',
    verificationStatus: 'verified',
    fieldConfidence: {
      merchant: 98,
      taxCode: 96,
      invoiceNumber: 99,
      invoiceDate: 97,
      subtotal: 95,
      taxAmount: 94,
      totalAmount: 99,
    },
    items: [
      {
        id: 'item-1',
        description: 'Keychron K2 Wireless Mechanical Keyboard',
        quantity: 2,
        unitPrice: 1200000,
        lineTotal: 2400000,
      },
      {
        id: 'item-2',
        description: 'Office Stationery & Notebook Pack',
        quantity: 2,
        unitPrice: 200000,
        lineTotal: 400000,
      },
    ],
  },
  {
    id: 'INV-002',
    expenseId: 'EX-0042',
    invoiceNumber: 'INV-88412',
    merchant: 'XYZ Corp Bistro',
    taxCode: '0319988776',
    invoiceDate: '2026-12-06',
    subtotal: 77.27,
    taxAmount: 7.73,
    totalAmount: 85.0,
    currency: 'USD',
    fileName: 'receipt-client-lunch.png',
    fileType: 'image/png',
    s3ObjectKey: 'tenants/t1/invoices/4d1b7e-inv002.png',
    ocrStatus: 'completed',
    verificationStatus: 'needs_review',
    potentialDuplicateOf: 'INV-005',
    fieldConfidence: {
      merchant: 94,
      taxCode: 81,
      invoiceNumber: 91,
      invoiceDate: 95,
      subtotal: 89,
      taxAmount: 78,
      totalAmount: 97,
    },
    items: [
      {
        id: 'item-201',
        description: 'Executive Business Lunch Set (4 guests)',
        quantity: 4,
        unitPrice: 16.5,
        lineTotal: 66.0,
      },
      {
        id: 'item-202',
        description: 'Artisanal Coffee & Mineral Water',
        quantity: 4,
        unitPrice: 2.82,
        lineTotal: 11.27,
      },
    ],
  },
  {
    id: 'INV-003',
    expenseId: 'EX-0044',
    invoiceNumber: 'AWS-2026-1208',
    merchant: 'Office Mart & Cloud',
    taxCode: '0108765432',
    invoiceDate: '2026-12-08',
    subtotal: 3477273,
    taxAmount: 347727,
    totalAmount: 3825000,
    currency: 'VND',
    fileName: 'INV-003-aws-staging.pdf',
    fileType: 'application/pdf',
    s3ObjectKey: 'tenants/t1/invoices/2c8a11-inv003.pdf',
    ocrStatus: 'processing',
    verificationStatus: 'needs_review',
    items: [
      {
        id: 'item-301',
        description: 'EC2 + RDS Staging Sandbox (Monthly)',
        quantity: 1,
        unitPrice: 3477273,
        lineTotal: 3477273,
      },
    ],
  },
  {
    id: 'INV-004',
    expenseId: 'EX-0046',
    invoiceNumber: 'CH-9921',
    merchant: 'CloudHost VN',
    taxCode: '0309123456',
    invoiceDate: '2026-12-04',
    subtotal: 290.91,
    taxAmount: 29.09,
    totalAmount: 320.0,
    currency: 'USD',
    fileName: 'equipment-invoice-046.pdf',
    fileType: 'application/pdf',
    s3ObjectKey: 'tenants/t1/invoices/8a3e99-inv004.pdf',
    ocrStatus: 'failed',
    verificationStatus: 'needs_review',
    items: [
      {
        id: 'item-401',
        description: 'USB-C Dual Display Dock + Monitor Arm',
        quantity: 1,
        unitPrice: 290.91,
        lineTotal: 290.91,
      },
    ],
  },
  {
    id: 'INV-005',
    expenseId: 'EX-0047',
    invoiceNumber: 'INV-88412',
    merchant: 'XYZ Corp Bistro',
    taxCode: '0319988776',
    invoiceDate: '2026-12-06',
    subtotal: 77.27,
    taxAmount: 7.73,
    totalAmount: 85.0,
    currency: 'USD',
    fileName: 'xyz-bistro-copy.jpg',
    fileType: 'image/jpeg',
    s3ObjectKey: 'tenants/t1/invoices/7e2c14-inv005.jpg',
    ocrStatus: 'completed',
    verificationStatus: 'verified',
    potentialDuplicateOf: 'INV-002',
    fieldConfidence: {
      merchant: 96,
      taxCode: 92,
      invoiceNumber: 97,
      invoiceDate: 95,
      subtotal: 93,
      taxAmount: 90,
      totalAmount: 98,
    },
    items: [
      {
        id: 'item-501',
        description: 'Executive Business Lunch Set (4 guests)',
        quantity: 4,
        unitPrice: 16.5,
        lineTotal: 66.0,
      },
    ],
  },
];

const InvoiceContext = createContext<InvoiceContextValue | undefined>(undefined);

export const InvoiceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useApp();
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);

  const getInvoiceById = (id: string) =>
    invoices.find((inv) => inv.id.toLowerCase() === id.toLowerCase());

  const updateInvoiceData = (id: string, payload: UpdateInvoiceOcrPayload) => {
    if (isAuthenticated) {
      expensioApi.invoices.updateOcrData(id, payload as unknown as Record<string, unknown>).catch(() => {});
    }
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              ...payload,
            }
          : inv
      )
    );
  };

  const markInvoiceVerified = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              ocrStatus: 'completed',
              verificationStatus: 'verified',
            }
          : inv
      )
    );
  };

  const reprocessInvoiceOcr = (id: string) => {
    if (isAuthenticated) {
      expensioApi.invoices.triggerOcr(id).catch(() => {});
    }
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              ocrStatus: 'processing',
            }
          : inv
      )
    );

    window.setTimeout(() => {
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                ocrStatus: 'completed',
                fieldConfidence: inv.fieldConfidence ?? {
                  merchant: 95,
                  taxCode: 92,
                  invoiceNumber: 97,
                  invoiceDate: 96,
                  subtotal: 93,
                  taxAmount: 91,
                  totalAmount: 98,
                },
              }
            : inv
        )
      );
    }, 900);
  };

  const uploadNewInvoice = (fileName: string, fileType: string): InvoiceRecord => {
    const nextNum = invoices.length + 1;
    const id = `INV-${String(nextNum).padStart(3, '0')}`;
    const newInvoice: InvoiceRecord = {
      id,
      expenseId: 'EX-0045',
      invoiceNumber: `AUTO-${202600 + nextNum}`,
      merchant: 'Pending OCR Extraction',
      taxCode: '—',
      invoiceDate: new Date().toISOString().slice(0, 10),
      subtotal: 0,
      taxAmount: 0,
      totalAmount: 0,
      currency: 'VND',
      fileName,
      fileType,
      s3ObjectKey: `tenants/t1/invoices/${Date.now()}-${fileName}`,
      ocrStatus: 'processing',
      verificationStatus: 'needs_review',
      items: [],
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    window.setTimeout(() => {
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                merchant: 'VietJet Air JSC',
                taxCode: '0102345678',
                invoiceNumber: `VJ-${202600 + nextNum}`,
                subtotal: 4200000,
                taxAmount: 420000,
                totalAmount: 4620000,
                ocrStatus: 'completed',
                fieldConfidence: {
                  merchant: 97,
                  taxCode: 93,
                  invoiceNumber: 98,
                  invoiceDate: 96,
                  subtotal: 95,
                  taxAmount: 94,
                  totalAmount: 99,
                },
                items: [
                  {
                    id: `item-${Date.now()}`,
                    description: 'Round-trip Flight SGN - HAN (Business Travel)',
                    quantity: 1,
                    unitPrice: 4200000,
                    lineTotal: 4200000,
                  },
                ],
              }
            : inv
        )
      );
    }, 1000);

    return newInvoice;
  };

  const uploadInvoiceToS3 = async (
    expenseId: string,
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<InvoiceRecord> => {
    onProgress?.(10);
    const urlRes = await expensioApi.invoices.createUploadUrl({
      expenseId,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
    });
    const { uploadUrl, s3ObjectKey } = urlRes.data.data;

    onProgress?.(40);
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
      },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error(`S3 upload failed with status ${putRes.status}`);
    }

    onProgress?.(70);
    const saveRes = await expensioApi.invoices.saveMetadata({
      expenseId,
      s3ObjectKey,
      fileName: file.name,
      fileType: file.type || 'application/octet-stream',
    });
    const saved = saveRes.data.data;

    onProgress?.(85);
    const ocrRes = await expensioApi.invoices.triggerOcr(saved.id);
    const processed = ocrRes.data?.data ?? saved;
    onProgress?.(100);

    const record: InvoiceRecord = {
      id: String(processed.id ?? saved.id),
      expenseId,
      invoiceNumber: String(processed.invoiceNumber ?? `INV-${Date.now()}`),
      merchant: String(processed.merchant ?? 'Pending OCR Extraction'),
      taxCode: String(processed.taxCode ?? '—'),
      invoiceDate: String(processed.invoiceDate ?? new Date().toISOString().slice(0, 10)),
      subtotal: Number(processed.subtotal ?? 0),
      taxAmount: Number(processed.taxAmount ?? 0),
      totalAmount: Number(processed.totalAmount ?? 0),
      currency: (processed.currency as InvoiceRecord['currency']) ?? 'VND',
      fileName: file.name,
      fileType: file.type || 'application/octet-stream',
      s3ObjectKey,
      ocrStatus: (processed.ocrStatus as InvoiceRecord['ocrStatus']) ?? 'completed',
      verificationStatus:
        (processed.verificationStatus as InvoiceRecord['verificationStatus']) ?? 'needs_review',
      items: Array.isArray(processed.items) ? processed.items : [],
    };

    setInvoices((prev) => [record, ...prev]);
    return record;
  };

  return (
    <InvoiceContext.Provider
      value={{
        invoices,
        getInvoiceById,
        updateInvoiceData,
        markInvoiceVerified,
        reprocessInvoiceOcr,
        uploadNewInvoice,
        uploadInvoiceToS3,
      }}
    >
      {children}
    </InvoiceContext.Provider>
  );
};

export function useInvoices(): InvoiceContextValue {
  const ctx = useContext(InvoiceContext);
  if (!ctx) {
    throw new Error('useInvoices must be used within an InvoiceProvider');
  }
  return ctx;
}
