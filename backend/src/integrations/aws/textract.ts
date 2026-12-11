import {
  AnalyzeExpenseCommand,
  TextractClient,
  type ExpenseDocument,
} from '@aws-sdk/client-textract';
import { env } from '../../config/env';

export interface ParsedInvoiceOcrResult {
  merchant: string;
  taxCode: string | null;
  invoiceNumber: string;
  invoiceDate: string;
  subtotal: number;
  tax: number;
  total: number;
  fieldConfidence: Record<string, number>;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  rawResponse: unknown;
}

const textractClient = new TextractClient({ region: env.AWS_REGION });

function parseNumeric(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseAnalyzeExpenseDocument(
  doc: ExpenseDocument | undefined
): Omit<ParsedInvoiceOcrResult, 'rawResponse'> {
  const summaryFields = doc?.SummaryFields ?? [];
  const fieldMap = new Map<string, { value: string; confidence: number }>();

  for (const field of summaryFields) {
    const typeText = field.Type?.Text;
    const valueText = field.ValueDetection?.Text;
    const confidence = Math.round(field.ValueDetection?.Confidence ?? 0);
    if (typeText && valueText) {
      fieldMap.set(typeText, { value: valueText, confidence });
    }
  }

  const vendor = fieldMap.get('VENDOR_NAME');
  const taxId = fieldMap.get('TAX_PAYER_ID');
  const invNo = fieldMap.get('INVOICE_RECEIPT_ID');
  const invDate = fieldMap.get('INVOICE_RECEIPT_DATE');
  const subtotalField = fieldMap.get('SUBTOTAL');
  const taxField = fieldMap.get('TAX');
  const totalField = fieldMap.get('TOTAL');

  const items: ParsedInvoiceOcrResult['items'] = [];
  for (const group of doc?.LineItemGroups ?? []) {
    for (const line of group.LineItems ?? []) {
      const cols = new Map<string, string>();
      for (const field of line.LineItemExpenseFields ?? []) {
        if (field.Type?.Text && field.ValueDetection?.Text) {
          cols.set(field.Type.Text, field.ValueDetection.Text);
        }
      }
      const description = cols.get('ITEM') ?? 'Line Item';
      const quantity = parseNumeric(cols.get('QUANTITY')) || 1;
      const unitPrice = parseNumeric(cols.get('UNIT_PRICE'));
      const lineTotal = parseNumeric(cols.get('PRICE')) || unitPrice * quantity;
      items.push({ description, quantity, unitPrice, lineTotal });
    }
  }

  const total = parseNumeric(totalField?.value);
  const tax = parseNumeric(taxField?.value);
  const subtotal = parseNumeric(subtotalField?.value) || Math.max(0, total - tax);

  return {
    merchant: vendor?.value ?? 'Unknown Merchant',
    taxCode: taxId?.value ?? null,
    invoiceNumber: invNo?.value ?? `INV-${Date.now()}`,
    invoiceDate: invDate?.value ?? new Date().toISOString().slice(0, 10),
    subtotal,
    tax,
    total,
    fieldConfidence: {
      ...(vendor ? { merchant: vendor.confidence } : {}),
      ...(taxId ? { taxCode: taxId.confidence } : {}),
      ...(invNo ? { invoiceNumber: invNo.confidence } : {}),
      ...(invDate ? { invoiceDate: invDate.confidence } : {}),
      ...(subtotalField ? { subtotal: subtotalField.confidence } : {}),
      ...(taxField ? { taxAmount: taxField.confidence } : {}),
      ...(totalField ? { totalAmount: totalField.confidence } : {}),
    },
    items,
  };
}

export async function analyzeInvoiceFromS3(
  s3ObjectKey: string,
  fallbackAmount = 250000
): Promise<ParsedInvoiceOcrResult> {
  if (env.AWS_MODE === 'mock') {
    const subtotal = Number((fallbackAmount / 1.1).toFixed(2));
    const tax = Number((fallbackAmount - subtotal).toFixed(2));
    return {
      merchant: 'ABC Store',
      taxCode: '0314567890',
      invoiceNumber: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      subtotal,
      tax,
      total: fallbackAmount,
      fieldConfidence: {
        merchant: 96,
        taxCode: 92,
        invoiceNumber: 97,
        invoiceDate: 95,
        subtotal: 94,
        taxAmount: 91,
        totalAmount: 98,
      },
      items: [
        {
          description: 'Business Expense Item (Extracted)',
          quantity: 1,
          unitPrice: subtotal,
          lineTotal: subtotal,
        },
      ],
      rawResponse: {
        provider: 'mock-textract',
        s3ObjectKey,
        analyzedAt: new Date().toISOString(),
      },
    };
  }

  const command = new AnalyzeExpenseCommand({
    Document: {
      S3Object: {
        Bucket: env.AWS_S3_BUCKET,
        Name: s3ObjectKey,
      },
    },
  });

  const response = await textractClient.send(command);
  const parsed = parseAnalyzeExpenseDocument(response.ExpenseDocuments?.[0]);

  return {
    ...parsed,
    rawResponse: response,
  };
}
