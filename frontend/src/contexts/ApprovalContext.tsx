import React, { createContext, useContext, useEffect, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { expensioApi } from '@/services/endpoints';
import type { ApprovalRequestRecord } from '@/types/approval';

interface ApprovalContextValue {
  approvals: ApprovalRequestRecord[];
  getApprovalById: (id: string) => ApprovalRequestRecord | undefined;
  approveRequest: (id: string, approverName: string, comment?: string) => void;
  rejectRequest: (id: string, approverName: string, reason: string) => void;
}

const INITIAL_APPROVALS: ApprovalRequestRecord[] = [
  {
    id: 'APR-101',
    expenseId: 'EX-0045',
    employeeName: 'Alex Nguyen',
    employeeEmail: 'alex.nguyen@techviet.vn',
    department: 'Product Engineering',
    expenseTitle: 'Travel — Hanoi Client Visit',
    category: 'Travel',
    amount: 11475000,
    currency: 'VND',
    description: '2-day business travel for enterprise deployment kickoff in Hanoi.',
    submittedDate: '2026-12-05',
    status: 'pending',
    invoiceId: 'INV-001',
    invoiceFileName: 'INV-001-abc-store.pdf',
    timeline: [
      {
        id: 'ap-101-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-05T08:30:00Z',
      },
      {
        id: 'ap-101-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-05T08:35:00Z',
      },
      {
        id: 'ap-101-3',
        step: 'Reviewed',
        actor: 'Expensio Policy Check',
        timestamp: '2026-12-05T08:36:00Z',
        comment: 'Receipt attached. Assigned to Product Engineering Manager.',
      },
    ],
  },
  {
    id: 'APR-102',
    expenseId: 'EX-0046',
    employeeName: 'Sarah Vo',
    employeeEmail: 'sarah.vo@techviet.vn',
    department: 'Product Engineering',
    expenseTitle: 'Equipment — USB-C Dock & Monitor Arm',
    category: 'Equipment',
    amount: 320,
    currency: 'USD',
    description: 'Hardware upgrade for dual-monitor remote workstation setup.',
    submittedDate: '2026-12-06',
    status: 'pending',
    invoiceId: 'INV-004',
    invoiceFileName: 'equipment-invoice-046.pdf',
    timeline: [
      {
        id: 'ap-102-1',
        step: 'Created',
        actor: 'Sarah Vo',
        timestamp: '2026-12-06T10:15:00Z',
      },
      {
        id: 'ap-102-2',
        step: 'Submitted',
        actor: 'Sarah Vo',
        timestamp: '2026-12-06T10:18:00Z',
      },
    ],
  },
  {
    id: 'APR-103',
    expenseId: 'EX-0042',
    employeeName: 'John Tran',
    employeeEmail: 'john.tran@techviet.vn',
    department: 'Sales',
    expenseTitle: 'Meeting — Q4 Enterprise Client Lunch',
    category: 'Client Meeting',
    amount: 85,
    currency: 'USD',
    description: 'Working lunch with enterprise client stakeholders.',
    submittedDate: '2026-12-07',
    status: 'pending',
    invoiceId: 'INV-002',
    invoiceFileName: 'receipt-client-lunch.png',
    timeline: [
      {
        id: 'ap-103-1',
        step: 'Created',
        actor: 'John Tran',
        timestamp: '2026-12-07T13:10:00Z',
      },
      {
        id: 'ap-103-2',
        step: 'Submitted',
        actor: 'John Tran',
        timestamp: '2026-12-07T13:15:00Z',
      },
    ],
  },
  {
    id: 'APR-098',
    expenseId: 'EX-0041',
    employeeName: 'Linh Pham',
    employeeEmail: 'linh.pham@techviet.vn',
    department: 'Product Engineering',
    expenseTitle: 'Office Supplies — Keyboards & Stationery',
    category: 'Office Supplies',
    amount: 3060000,
    currency: 'VND',
    description: 'Onboarding equipment and stationery for new engineers.',
    submittedDate: '2026-12-04',
    status: 'approved',
    invoiceId: 'INV-001',
    invoiceFileName: 'INV-001-abc-store.pdf',
    timeline: [
      {
        id: 'ap-098-1',
        step: 'Created',
        actor: 'Linh Pham',
        timestamp: '2026-12-04T09:00:00Z',
      },
      {
        id: 'ap-098-2',
        step: 'Submitted',
        actor: 'Linh Pham',
        timestamp: '2026-12-04T09:05:00Z',
      },
      {
        id: 'ap-098-3',
        step: 'Approved',
        actor: 'Sarah Tran',
        timestamp: '2026-12-04T14:20:00Z',
        comment: 'Approved within Q4 onboarding equipment budget.',
      },
    ],
  },
  {
    id: 'APR-097',
    expenseId: 'EX-0043',
    employeeName: 'Alex Nguyen',
    employeeEmail: 'alex.nguyen@techviet.vn',
    department: 'Product Engineering',
    expenseTitle: 'Transportation — Airport Express Taxi',
    category: 'Transportation',
    amount: 45,
    currency: 'USD',
    description: 'Airport transfer for client site architecture workshop.',
    submittedDate: '2026-12-03',
    status: 'rejected',
    rejectionReason: 'Missing itemized taxi receipt. Please attach the official e-receipt.',
    invoiceFileName: 'taxi-summary-note.jpg',
    timeline: [
      {
        id: 'ap-097-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-03T08:10:00Z',
      },
      {
        id: 'ap-097-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-03T08:12:00Z',
      },
      {
        id: 'ap-097-3',
        step: 'Rejected',
        actor: 'Sarah Tran',
        timestamp: '2026-12-03T11:05:00Z',
        comment: 'Missing itemized taxi receipt. Please attach the official e-receipt.',
      },
    ],
  },
];

const ApprovalContext = createContext<ApprovalContextValue | undefined>(undefined);

export const ApprovalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useApp();
  const [approvals, setApprovals] = useState<ApprovalRequestRecord[]>(INITIAL_APPROVALS);

  useEffect(() => {
    if (!isAuthenticated) return;
    expensioApi.approvals
      .pending()
      .then((res) => {
        const rows = res.data?.data ?? res.data;
        if (Array.isArray(rows)) {
          setApprovals(rows);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const getApprovalById = (id: string) =>
    approvals.find((item) => item.id.toLowerCase() === id.toLowerCase());

  const approveRequest = (id: string, approverName: string, comment?: string) => {
    if (isAuthenticated) {
      expensioApi.approvals.approve(id, comment).catch(() => {});
    }
    const now = new Date().toISOString();
    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'approved',
              timeline: [
                ...item.timeline,
                {
                  id: `ap-${Date.now()}`,
                  step: 'Approved',
                  actor: approverName,
                  timestamp: now,
                  comment: comment?.trim() || 'Approved by manager.',
                },
              ],
            }
          : item
      )
    );
  };

  const rejectRequest = (id: string, approverName: string, reason: string) => {
    if (isAuthenticated) {
      expensioApi.approvals.reject(id, reason).catch(() => {});
    }
    const now = new Date().toISOString();
    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'rejected',
              rejectionReason: reason,
              timeline: [
                ...item.timeline,
                {
                  id: `ap-${Date.now()}`,
                  step: 'Rejected',
                  actor: approverName,
                  timestamp: now,
                  comment: reason,
                },
              ],
            }
          : item
      )
    );
  };

  return (
    <ApprovalContext.Provider
      value={{
        approvals,
        getApprovalById,
        approveRequest,
        rejectRequest,
      }}
    >
      {children}
    </ApprovalContext.Provider>
  );
};

export function useApprovals(): ApprovalContextValue {
  const ctx = useContext(ApprovalContext);
  if (!ctx) {
    throw new Error('useApprovals must be used within an ApprovalProvider');
  }
  return ctx;
}
