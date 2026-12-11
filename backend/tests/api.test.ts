import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import {
  buildUnguessableS3Key,
  validateInvoiceFile,
} from '../src/integrations/aws/s3';
import { analyzeInvoiceFromS3 } from '../src/integrations/aws/textract';
import { signAccessToken, verifyAccessToken } from '../src/utils/jwt';

const app = createApp();

describe('Expensio Backend API & Security Baseline', () => {
  it('GET /api/health returns 200 and service metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('expensio-backend');
  });

  it('GET /api/docs.json returns OpenAPI 3.0 specification', async () => {
    const res = await request(app).get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths['/expenses']).toBeDefined();
  });

  it('Rejects unauthenticated access to protected routes with 401', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('Validates login payload via Zod and returns 400 on invalid input', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: '',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('Signs and verifies JWT access tokens with tenantId and role claims', () => {
    const token = signAccessToken({
      sub: 'user-1',
      tenantId: 'tenant-abc',
      role: 'MANAGER',
      email: 'manager@company.vn',
    });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('user-1');
    expect(decoded.tenantId).toBe('tenant-abc');
    expect(decoded.role).toBe('MANAGER');
  });

  it('Enforces strict S3 invoice file validation (rejects executables, fake MIME, >10MB)', () => {
    expect(() =>
      validateInvoiceFile({
        fileName: 'malware.exe',
        mimeType: 'application/octet-stream',
        fileSize: 1024,
      })
    ).toThrow();

    expect(() =>
      validateInvoiceFile({
        fileName: '../secret.pdf',
        mimeType: 'application/pdf',
        fileSize: 1024,
      })
    ).toThrow();

    expect(() =>
      validateInvoiceFile({
        fileName: 'huge.pdf',
        mimeType: 'application/pdf',
        fileSize: 20 * 1024 * 1024,
      })
    ).toThrow();

    const valid = validateInvoiceFile({
      fileName: 'receipt-2026.png',
      mimeType: 'image/png',
      fileSize: 512000,
    });
    expect(valid.safeExtension).toBe('.png');

    const key = buildUnguessableS3Key('tenant-123', valid.safeExtension);
    expect(key.startsWith('tenants/tenant-123/invoices/')).toBe(true);
    expect(key.endsWith('.png')).toBe(true);
  });

  it('Parses mock Textract OCR response with normalized amounts and line items', async () => {
    const ocr = await analyzeInvoiceFromS3(
      'tenants/t1/invoices/sample.pdf',
      1100000
    );
    expect(ocr.total).toBe(1100000);
    expect(ocr.subtotal).toBe(1000000);
    expect(ocr.tax).toBe(100000);
    expect(ocr.items.length).toBeGreaterThan(0);
  });
});
