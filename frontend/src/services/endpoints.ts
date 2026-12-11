import { apiClient } from './apiClient';

/**
 * Typed REST API contract aligned with Expensio Backend Architecture (Section 7):
 * Express + Prisma + AWS S3 Presigned Upload + Amazon Textract OCR.
 */
export const expensioApi = {
  auth: {
    registerCompany: (payload: {
      companyName: string;
      companyEmail: string;
      companyPhone: string;
      address: string;
      taxCode?: string;
      fullName: string;
      workEmail: string;
      password: string;
    }) => apiClient.post('/auth/register-company', payload),
    login: (payload: { email: string; password: string }) =>
      apiClient.post('/auth/login', payload),
    logout: () => apiClient.post('/auth/logout'),
    me: () => apiClient.get('/auth/me'),
  },

  employees: {
    list: () => apiClient.get('/employees'),
    create: (payload: {
      fullName: string;
      email: string;
      departmentId: string;
      role: string;
    }) => apiClient.post('/employees', payload),
    update: (id: string, payload: Record<string, unknown>) =>
      apiClient.put(`/employees/${id}`, payload),
    deactivate: (id: string) => apiClient.delete(`/employees/${id}`),
  },

  expenses: {
    list: (params?: Record<string, string>) =>
      apiClient.get('/expenses', { params }),
    create: (payload: Record<string, unknown>) =>
      apiClient.post('/expenses', payload),
    getById: (id: string) => apiClient.get(`/expenses/${id}`),
    update: (id: string, payload: Record<string, unknown>) =>
      apiClient.put(`/expenses/${id}`, payload),
    remove: (id: string) => apiClient.delete(`/expenses/${id}`),
    submit: (id: string) => apiClient.post(`/expenses/${id}/submit`),
  },

  invoices: {
    createUploadUrl: (payload: {
      expenseId: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
    }) => apiClient.post('/invoices/upload-url', payload),
    saveMetadata: (payload: {
      expenseId: string;
      s3ObjectKey: string;
      fileName: string;
      fileType: string;
    }) => apiClient.post('/invoices', payload),
    triggerOcr: (id: string) => apiClient.post(`/invoices/${id}/process`),
    getById: (id: string) => apiClient.get(`/invoices/${id}`),
    updateOcrData: (id: string, payload: Record<string, unknown>) =>
      apiClient.put(`/invoices/${id}`, payload),
  },

  approvals: {
    pending: () => apiClient.get('/approvals/pending'),
    approve: (id: string, comment?: string) =>
      apiClient.post(`/approvals/${id}/approve`, { comment }),
    reject: (id: string, reason: string) =>
      apiClient.post(`/approvals/${id}/reject`, { reason }),
  },

  reports: {
    summary: (params?: Record<string, string>) =>
      apiClient.get('/reports/summary', { params }),
    monthly: (params?: Record<string, string>) =>
      apiClient.get('/reports/monthly', { params }),
    departments: (params?: Record<string, string>) =>
      apiClient.get('/reports/departments', { params }),
    exportPdf: (params?: Record<string, string>) =>
      apiClient.get('/reports/export/pdf', { params, responseType: 'blob' }),
    exportExcel: (params?: Record<string, string>) =>
      apiClient.get('/reports/export/excel', { params, responseType: 'blob' }),
  },
};
