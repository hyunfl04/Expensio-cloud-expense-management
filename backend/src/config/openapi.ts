export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Expensio – Cloud-based Expense & Invoice Management API',
    version: '1.0.0',
    description:
      'Multi-tenant REST API for internal expense workflows, AWS S3 presigned invoice storage, Amazon Textract OCR, approvals, and financial reporting.',
  },
  servers: [{ url: '/api', description: 'Expensio API v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        security: [],
        responses: { 200: { description: 'Service is healthy' } },
      },
    },
    '/auth/register-company': {
      post: {
        summary: 'Register new company tenant and initial Company Admin',
        security: [],
        responses: { 201: { description: 'Tenant and admin created' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Sign in with work email and password',
        security: [],
        responses: { 200: { description: 'JWT access token returned' } },
      },
    },
    '/auth/logout': {
      post: { summary: 'Sign out current session', responses: { 200: { description: 'Signed out' } } },
    },
    '/auth/me': {
      get: { summary: 'Get authenticated user profile', responses: { 200: { description: 'User profile' } } },
    },
    '/employees': {
      get: { summary: 'List tenant employees (Company Admin)', responses: { 200: { description: 'Employee list' } } },
      post: { summary: 'Create employee in tenant (Company Admin)', responses: { 201: { description: 'Created' } } },
    },
    '/employees/{id}': {
      get: { summary: 'Get employee details', responses: { 200: { description: 'Employee' } } },
      put: { summary: 'Update employee', responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Deactivate employee', responses: { 200: { description: 'Deactivated' } } },
    },
    '/expenses': {
      get: { summary: 'List tenant expenses (role-scoped)', responses: { 200: { description: 'Expense list' } } },
      post: { summary: 'Create draft expense', responses: { 201: { description: 'Created' } } },
    },
    '/expenses/{id}': {
      get: { summary: 'Get expense detail', responses: { 200: { description: 'Expense detail' } } },
      put: { summary: 'Update draft/rejected expense', responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Delete draft expense', responses: { 200: { description: 'Deleted' } } },
    },
    '/expenses/{id}/submit': {
      post: { summary: 'Submit expense for manager approval', responses: { 200: { description: 'Submitted' } } },
    },
    '/invoices/upload-url': {
      post: { summary: 'Generate private S3 presigned upload URL', responses: { 200: { description: 'Presigned URL' } } },
    },
    '/invoices': {
      get: { summary: 'List invoices', responses: { 200: { description: 'Invoice list' } } },
      post: { summary: 'Save uploaded invoice metadata', responses: { 201: { description: 'Created' } } },
    },
    '/invoices/{id}/process': {
      post: { summary: 'Trigger Amazon Textract OCR processing', responses: { 200: { description: 'OCR completed' } } },
    },
    '/invoices/{id}': {
      get: { summary: 'Get invoice details and presigned download URL', responses: { 200: { description: 'Invoice detail' } } },
      put: { summary: 'Update or verify extracted invoice fields', responses: { 200: { description: 'Updated' } } },
    },
    '/approvals/pending': {
      get: { summary: 'List pending approval requests in manager scope', responses: { 200: { description: 'Pending queue' } } },
    },
    '/approvals/{id}/approve': {
      post: { summary: 'Approve expense request', responses: { 200: { description: 'Approved' } } },
    },
    '/approvals/{id}/reject': {
      post: { summary: 'Reject expense request with mandatory reason', responses: { 200: { description: 'Rejected' } } },
    },
    '/reports/summary': {
      get: { summary: 'Expense summary totals', responses: { 200: { description: 'Summary' } } },
    },
    '/reports/monthly': {
      get: { summary: 'Monthly spending trend', responses: { 200: { description: 'Monthly data' } } },
    },
    '/reports/departments': {
      get: { summary: 'Department spending breakdown', responses: { 200: { description: 'Department data' } } },
    },
    '/reports/export/pdf': {
      get: { summary: 'Export financial report as PDF', responses: { 200: { description: 'PDF file' } } },
    },
    '/reports/export/excel': {
      get: { summary: 'Export financial report as Excel (.xlsx)', responses: { 200: { description: 'Excel workbook' } } },
    },
  },
};
