import crypto from 'node:crypto';
import path from 'node:path';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../../config/env';
import { BadRequestError } from '../../utils/errors';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const s3Client = new S3Client({ region: env.AWS_REGION });

export function validateInvoiceFile(input: {
  fileName: string;
  mimeType: string;
  fileSize: number;
}): { safeExtension: string } {
  if (
    !input.fileName ||
    input.fileName.includes('..') ||
    input.fileName.includes('/') ||
    input.fileName.includes('\\')
  ) {
    throw new BadRequestError('Path traversal or directory separators are not allowed in filename');
  }

  const safeBase = path.basename(input.fileName);
  if (!safeBase || /[<>:"/\\|?*]/.test(safeBase)) {
    throw new BadRequestError('Invalid filename characters detected');
  }

  const ext = path.extname(safeBase).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new BadRequestError(
      'Unsupported file extension. Allowed: .pdf, .jpg, .jpeg, .png'
    );
  }

  if (!ALLOWED_MIME_TYPES.has(input.mimeType.toLowerCase())) {
    throw new BadRequestError(
      'Unsupported MIME type. Allowed: application/pdf, image/jpeg, image/png'
    );
  }

  if (input.fileSize <= 0 || input.fileSize > MAX_FILE_SIZE_BYTES) {
    throw new BadRequestError('File size must be between 1 byte and 10 MB');
  }

  return { safeExtension: ext };
}

export function buildUnguessableS3Key(
  tenantId: string,
  extension: string
): string {
  const randomId = crypto.randomUUID();
  return `tenants/${tenantId}/invoices/${randomId}${extension}`;
}

export async function createPresignedUploadUrl(params: {
  s3ObjectKey: string;
  mimeType: string;
  fileSize: number;
}): Promise<{ uploadUrl: string; expiresInSeconds: number }> {
  const expiresInSeconds = 300;

  if (env.AWS_MODE === 'mock') {
    return {
      uploadUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${params.s3ObjectKey}?X-Mock-Presigned=upload&expires=${expiresInSeconds}`,
      expiresInSeconds,
    };
  }

  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: params.s3ObjectKey,
    ContentType: params.mimeType,
    ContentLength: params.fileSize,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: expiresInSeconds,
  });

  return { uploadUrl, expiresInSeconds };
}

export async function createPresignedDownloadUrl(
  s3ObjectKey: string
): Promise<{ downloadUrl: string; expiresInSeconds: number }> {
  const expiresInSeconds = 300;

  if (env.AWS_MODE === 'mock') {
    return {
      downloadUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${s3ObjectKey}?X-Mock-Presigned=download&expires=${expiresInSeconds}`,
      expiresInSeconds,
    };
  }

  const command = new GetObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: s3ObjectKey,
  });

  const downloadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: expiresInSeconds,
  });

  return { downloadUrl, expiresInSeconds };
}
