import { OcrStatus, UserRole, VerificationStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  buildUnguessableS3Key,
  createPresignedDownloadUrl,
  createPresignedUploadUrl,
  validateInvoiceFile,
} from '../integrations/aws/s3';
import { analyzeInvoiceFromS3 } from '../integrations/aws/textract';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { recordAuditLog } from './audit.service';

export async function listInvoices(
  tenantId: string,
  userId: string,
  role: UserRole
) {
  return prisma.invoice.findMany({
    where: {
      tenantId,
      ...(role === UserRole.EMPLOYEE ? { expense: { userId } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      expense: { select: { id: true, title: true, userId: true, currency: true } },
    },
  });
}

export async function generatePresignedUpload(
  tenantId: string,
  userId: string,
  role: UserRole,
  input: {
    expenseId: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
  }
) {
  const expense = await prisma.expense.findFirst({
    where: { id: input.expenseId, tenantId },
  });
  if (!expense) throw new NotFoundError('Expense not found in this tenant.');

  if (expense.userId !== userId && role !== UserRole.COMPANY_ADMIN) {
    throw new ForbiddenError('Cannot upload invoice for another user expense.');
  }

  const { safeExtension } = validateInvoiceFile({
    fileName: input.fileName,
    mimeType: input.mimeType,
    fileSize: input.fileSize,
  });

  const s3ObjectKey = buildUnguessableS3Key(tenantId, safeExtension);
  const presigned = await createPresignedUploadUrl({
    s3ObjectKey,
    mimeType: input.mimeType,
    fileSize: input.fileSize,
  });

  return {
    s3ObjectKey,
    uploadUrl: presigned.uploadUrl,
    expiresInSeconds: presigned.expiresInSeconds,
  };
}

export async function createInvoiceMetadata(
  tenantId: string,
  userId: string,
  role: UserRole,
  input: {
    expenseId: string;
    s3ObjectKey: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    invoiceNumber?: string;
    merchant?: string;
    taxCode?: string;
    invoiceDate?: string;
    subtotal?: number;
    tax?: number;
    total?: number;
    ipAddress?: string;
  }
) {
  const expense = await prisma.expense.findFirst({
    where: { id: input.expenseId, tenantId },
  });
  if (!expense) throw new NotFoundError('Expense not found in this tenant.');

  if (expense.userId !== userId && role !== UserRole.COMPANY_ADMIN) {
    throw new ForbiddenError('Cannot attach invoice to another user expense.');
  }

  // Ensure S3 key is strictly scoped to this tenant
  if (!input.s3ObjectKey.startsWith(`tenants/${tenantId}/invoices/`)) {
    throw new ForbiddenError('Invalid S3 object key scope for this tenant.');
  }

  // Duplicate invoice warning check (tenant + invoiceNumber + invoiceDate + merchant)
  let potentialDuplicateOf: string | null = null;
  if (input.invoiceNumber && input.merchant && input.invoiceDate) {
    const duplicate = await prisma.invoice.findFirst({
      where: {
        tenantId,
        invoiceNumber: input.invoiceNumber,
        merchant: input.merchant,
        invoiceDate: new Date(input.invoiceDate),
      },
      select: { id: true },
    });
    potentialDuplicateOf = duplicate?.id ?? null;
  }

  const created = await prisma.invoice.create({
    data: {
      tenantId,
      expenseId: input.expenseId,
      s3ObjectKey: input.s3ObjectKey,
      fileName: input.fileName,
      fileType: input.fileType,
      fileSize: input.fileSize,
      invoiceNumber: input.invoiceNumber,
      merchant: input.merchant,
      taxCode: input.taxCode,
      invoiceDate: input.invoiceDate ? new Date(input.invoiceDate) : null,
      subtotal: input.subtotal,
      tax: input.tax,
      total: input.total,
      ocrStatus: OcrStatus.PENDING,
      verificationStatus: VerificationStatus.NEEDS_REVIEW,
    },
  });

  await recordAuditLog({
    tenantId,
    actorId: userId,
    action: 'CREATE',
    entityType: 'INVOICE',
    entityId: created.id,
    ipAddress: input.ipAddress,
    details: `Saved invoice metadata ${created.fileName} for expense ${created.expenseId}.`,
  });

  return {
    ...created,
    potentialDuplicateOf,
  };
}

export async function processInvoiceOcr(
  tenantId: string,
  actorId: string,
  role: UserRole,
  invoiceId: string,
  ipAddress?: string
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, tenantId },
    include: { expense: true },
  });
  if (!invoice) throw new NotFoundError('Invoice not found in this tenant.');

  if (
    role === UserRole.EMPLOYEE &&
    invoice.expense.userId !== actorId
  ) {
    throw new ForbiddenError('Cannot trigger OCR on another user invoice.');
  }

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { ocrStatus: OcrStatus.PROCESSING },
  });

  try {
    const parsed = await analyzeInvoiceFromS3(
      invoice.s3ObjectKey,
      Number(invoice.expense.amount)
    );

    const updated = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: invoice.id } });

      const saved = await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          merchant: parsed.merchant,
          taxCode: parsed.taxCode,
          invoiceNumber: parsed.invoiceNumber,
          invoiceDate: new Date(parsed.invoiceDate),
          subtotal: parsed.subtotal,
          tax: parsed.tax,
          total: parsed.total,
          ocrStatus: OcrStatus.COMPLETED,
          verificationStatus: VerificationStatus.NEEDS_REVIEW,
          ocrRawData: parsed.rawResponse as object,
          items: {
            create: parsed.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          },
        },
        include: { items: true },
      });

      await tx.notification.create({
        data: {
          tenantId,
          userId: invoice.expense.userId,
          type: 'ocr_completed',
          title: 'Invoice OCR completed',
          message: `OCR extracted fields for ${invoice.fileName}. Please review.`,
        },
      });

      return saved;
    });

    await recordAuditLog({
      tenantId,
      actorId,
      action: 'OCR_PROCESS',
      entityType: 'INVOICE',
      entityId: invoice.id,
      ipAddress,
      details: `Processed Textract OCR for ${invoice.fileName} (${parsed.merchant}).`,
    });

    return {
      ...updated,
      fieldConfidence: parsed.fieldConfidence,
    };
  } catch (err) {
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { ocrStatus: OcrStatus.FAILED },
    });
    throw err;
  }
}

export async function getInvoiceById(
  tenantId: string,
  userId: string,
  role: UserRole,
  invoiceId: string
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, tenantId },
    include: {
      expense: { select: { id: true, title: true, userId: true, currency: true } },
      items: true,
    },
  });
  if (!invoice) throw new NotFoundError('Invoice not found in this tenant.');

  if (role === UserRole.EMPLOYEE && invoice.expense.userId !== userId) {
    throw new ForbiddenError('Cannot access invoice belonging to another user.');
  }

  const { downloadUrl, expiresInSeconds } = await createPresignedDownloadUrl(
    invoice.s3ObjectKey
  );

  // Check potential duplicate for Accountant verification
  let potentialDuplicateOf: string | null = null;
  if (invoice.invoiceNumber && invoice.merchant && invoice.invoiceDate) {
    const dup = await prisma.invoice.findFirst({
      where: {
        tenantId,
        id: { not: invoice.id },
        invoiceNumber: invoice.invoiceNumber,
        merchant: invoice.merchant,
        invoiceDate: invoice.invoiceDate,
      },
      select: { id: true },
    });
    potentialDuplicateOf = dup?.id ?? null;
  }

  return {
    ...invoice,
    downloadUrl,
    expiresInSeconds,
    potentialDuplicateOf,
  };
}

export async function updateInvoice(
  tenantId: string,
  actorId: string,
  role: UserRole,
  invoiceId: string,
  input: {
    invoiceNumber?: string;
    merchant?: string;
    taxCode?: string | null;
    invoiceDate?: string;
    subtotal?: number;
    tax?: number;
    total?: number;
    verify?: boolean;
    ipAddress?: string;
  }
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, tenantId },
    include: { expense: true },
  });
  if (!invoice) throw new NotFoundError('Invoice not found in this tenant.');

  const isPrivileged =
    role === UserRole.ACCOUNTANT || role === UserRole.COMPANY_ADMIN;
  if (!isPrivileged && invoice.expense.userId !== actorId) {
    throw new ForbiddenError('Not permitted to update this invoice.');
  }
  if (input.verify && !isPrivileged) {
    throw new ForbiddenError(
      'Only Accountants or Company Admins can mark an invoice as Verified.'
    );
  }

  const updated = await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      ...(input.invoiceNumber !== undefined
        ? { invoiceNumber: input.invoiceNumber }
        : {}),
      ...(input.merchant !== undefined ? { merchant: input.merchant } : {}),
      ...(input.taxCode !== undefined ? { taxCode: input.taxCode } : {}),
      ...(input.invoiceDate !== undefined
        ? { invoiceDate: new Date(input.invoiceDate) }
        : {}),
      ...(input.subtotal !== undefined ? { subtotal: input.subtotal } : {}),
      ...(input.tax !== undefined ? { tax: input.tax } : {}),
      ...(input.total !== undefined ? { total: input.total } : {}),
      ...(input.verify ? { verificationStatus: VerificationStatus.VERIFIED } : {}),
    },
    include: { items: true },
  });

  await recordAuditLog({
    tenantId,
    actorId,
    action: input.verify ? 'VERIFY' : 'UPDATE',
    entityType: 'INVOICE',
    entityId: updated.id,
    ipAddress: input.ipAddress,
    details: input.verify
      ? `Verified invoice ${updated.invoiceNumber ?? updated.id}.`
      : `Updated extracted OCR fields for invoice ${updated.id}.`,
  });

  return updated;
}
