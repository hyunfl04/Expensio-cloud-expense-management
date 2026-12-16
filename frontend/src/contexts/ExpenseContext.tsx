import React, { createContext, useContext, useEffect, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { expensioApi } from '@/services/endpoints';
import type { ExpenseAttachment, ExpenseCategory, ExpenseRecord, ExpenseStatus } from '@/types/expense';
import type { CurrencyCode } from '@/utils/format';

export interface SaveExpenseInput {
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: CurrencyCode;
  expenseDate: string;
  department: string;
  description: string;
  attachment?: ExpenseAttachment;
  submitImmediately: boolean;
  submittedBy: string;
}

interface ExpenseContextValue {
  expenses: ExpenseRecord[];
  getExpenseById: (id: string) => ExpenseRecord | undefined;
  createExpense: (input: SaveExpenseInput) => ExpenseRecord;
  updateExpense: (id: string, input: SaveExpenseInput) => ExpenseRecord | undefined;
  submitExpense: (id: string, actor: string) => void;
  withdrawExpense: (id: string, actor: string) => void;
  deleteExpense: (id: string) => void;
}

const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'EX-0041',
    title: 'Office Supplies — Ergonomic Keyboards & Stationery',
    category: 'Office Supplies',
    amount: 3060000,
    currency: 'VND',
    expenseDate: '2026-12-05',
    department: 'Product Engineering',
    description: 'Purchased office supplies and workstation accessories for 3 new developers.',
    status: 'approved',
    createdAt: '2026-12-05T09:15:00Z',
    submittedBy: 'Alex Nguyen',
    attachment: {
      fileName: 'INV-001-abc-store.pdf',
      fileSizeBytes: 428190,
      fileType: 'application/pdf',
      invoiceId: 'INV-001',
    },
    timeline: [
      {
        id: 'tl-41-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-05T09:15:00Z',
      },
      {
        id: 'tl-41-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-05T09:18:00Z',
      },
      {
        id: 'tl-41-3',
        step: 'Approved',
        actor: 'Sarah Tran',
        timestamp: '2026-12-05T14:30:00Z',
        comment: 'Approved within Q4 onboarding equipment budget.',
      },
    ],
  },
  {
    id: 'EX-0042',
    title: 'Client Meeting — Enterprise Onboarding Lunch',
    category: 'Client Meeting',
    amount: 85,
    currency: 'USD',
    expenseDate: '2026-12-06',
    department: 'Sales',
    description: 'Working lunch with enterprise client stakeholders to review rollout schedule.',
    status: 'pending',
    createdAt: '2026-12-06T13:40:00Z',
    submittedBy: 'Alex Nguyen',
    attachment: {
      fileName: 'receipt-client-lunch.png',
      fileSizeBytes: 812400,
      fileType: 'image/png',
      invoiceId: 'INV-002',
    },
    timeline: [
      {
        id: 'tl-42-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-06T13:40:00Z',
      },
      {
        id: 'tl-42-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-06T13:42:00Z',
      },
    ],
  },
  {
    id: 'EX-0043',
    title: 'Transportation — Airport Express Taxi',
    category: 'Transportation',
    amount: 45,
    currency: 'USD',
    expenseDate: '2026-12-07',
    department: 'Product Engineering',
    description: 'Airport transfer for client site architecture workshop.',
    status: 'rejected',
    createdAt: '2026-12-07T08:10:00Z',
    submittedBy: 'Alex Nguyen',
    rejectionReason: 'Missing itemized taxi receipt. Please attach the official e-receipt and resubmit.',
    attachment: {
      fileName: 'taxi-summary-note.jpg',
      fileSizeBytes: 245000,
      fileType: 'image/jpeg',
    },
    timeline: [
      {
        id: 'tl-43-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-07T08:10:00Z',
      },
      {
        id: 'tl-43-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-07T08:12:00Z',
      },
      {
        id: 'tl-43-3',
        step: 'Rejected',
        actor: 'Sarah Tran',
        timestamp: '2026-12-07T11:05:00Z',
        comment: 'Missing itemized taxi receipt. Please attach the official e-receipt and resubmit.',
      },
    ],
  },
  {
    id: 'EX-0044',
    title: 'AWS Cloud Staging Environment Renewal',
    category: 'Software & Cloud',
    amount: 3825000,
    currency: 'VND',
    expenseDate: '2026-12-08',
    department: 'Product Engineering',
    description: 'Monthly staging sandbox usage for Textract OCR verification tests.',
    status: 'processing',
    createdAt: '2026-12-08T10:05:00Z',
    submittedBy: 'Alex Nguyen',
    attachment: {
      fileName: 'INV-003-aws-staging.pdf',
      fileSizeBytes: 512000,
      fileType: 'application/pdf',
      invoiceId: 'INV-003',
    },
    timeline: [
      {
        id: 'tl-44-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-08T10:05:00Z',
      },
      {
        id: 'tl-44-2',
        step: 'Submitted',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-08T10:07:00Z',
      },
      {
        id: 'tl-44-3',
        step: 'Reviewed',
        actor: 'Amazon Textract OCR',
        timestamp: '2026-12-08T10:08:00Z',
        comment: 'Invoice OCR extraction in progress.',
      },
    ],
  },
  {
    id: 'EX-0045',
    title: 'Hanoi Client Visit — Flight & Hotel',
    category: 'Travel',
    amount: 11475000,
    currency: 'VND',
    expenseDate: '2026-12-08',
    department: 'Product Engineering',
    description: '2-day business travel for enterprise deployment kickoff in Hanoi.',
    status: 'draft',
    createdAt: '2026-12-08T16:20:00Z',
    submittedBy: 'Alex Nguyen',
    timeline: [
      {
        id: 'tl-45-1',
        step: 'Created',
        actor: 'Alex Nguyen',
        timestamp: '2026-12-08T16:20:00Z',
        comment: 'Saved as draft pending hotel folio upload.',
      },
    ],
  },
  {
    id: 'EX-0046',
    title: 'USB-C Dock & Monitor Arm',
    category: 'Equipment',
    amount: 320,
    currency: 'USD',
    expenseDate: '2026-12-04',
    department: 'Product Engineering',
    description: 'Hardware upgrade for remote workstation setup.',
    status: 'pending',
    createdAt: '2026-12-04T15:10:00Z',
    submittedBy: 'Sarah Vo',
    attachment: {
      fileName: 'equipment-invoice-046.pdf',
      fileSizeBytes: 390210,
      fileType: 'application/pdf',
    },
    timeline: [
      {
        id: 'tl-46-1',
        step: 'Created',
        actor: 'Sarah Vo',
        timestamp: '2026-12-04T15:10:00Z',
      },
      {
        id: 'tl-46-2',
        step: 'Submitted',
        actor: 'Sarah Vo',
        timestamp: '2026-12-04T15:12:00Z',
      },
    ],
  },
  {
    id: 'EX-0047',
    title: 'Digital Ads Campaign Boost (Q4)',
    category: 'Client Meeting',
    amount: 18500000,
    currency: 'VND',
    expenseDate: '2026-12-02',
    department: 'Marketing',
    description: 'Sponsored LinkedIn campaign for B2B SaaS lead generation.',
    status: 'approved',
    createdAt: '2026-12-02T11:00:00Z',
    submittedBy: 'Lan Do',
    attachment: {
      fileName: 'linkedin-ads-receipt.pdf',
      fileSizeBytes: 615000,
      fileType: 'application/pdf',
    },
    timeline: [
      {
        id: 'tl-47-1',
        step: 'Created',
        actor: 'Lan Do',
        timestamp: '2026-12-02T11:00:00Z',
      },
      {
        id: 'tl-47-2',
        step: 'Submitted',
        actor: 'Lan Do',
        timestamp: '2026-12-02T11:02:00Z',
      },
      {
        id: 'tl-47-3',
        step: 'Approved',
        actor: 'Hoang Pham',
        timestamp: '2026-12-02T16:45:00Z',
      },
    ],
  },
];

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useApp();
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);

  useEffect(() => {
    if (!isAuthenticated) return;
    expensioApi.expenses
      .list()
      .then((res) => {
        const rows = res.data?.data ?? res.data;
        if (Array.isArray(rows)) {
          const mapped: ExpenseRecord[] = rows.map((r: Record<string, unknown>) => ({
            id: String(r.id ?? ''),
            title: String(r.title ?? ''),
            category: String(
              (r.category as { name?: string })?.name ?? r.categoryName ?? r.category ?? 'Other'
            ) as ExpenseRecord['category'],
            amount: Number(r.amount ?? 0),
            currency: (r.currency as ExpenseRecord['currency']) ?? 'VND',
            expenseDate: String(r.expenseDate ?? r.createdAt ?? new Date().toISOString()).slice(0, 10),
            department: String(
              (r.department as { name?: string })?.name ?? r.departmentName ?? r.department ?? 'General'
            ),
            description: String(r.description ?? ''),
            status: String(r.status ?? 'draft').toLowerCase() as ExpenseStatus,
            createdAt: String(r.createdAt ?? new Date().toISOString()),
            submittedBy: String(
              (r.user as { fullName?: string })?.fullName ?? r.submittedBy ?? 'User'
            ),
            rejectionReason: r.rejectionReason ? String(r.rejectionReason) : undefined,
            timeline: Array.isArray(r.timeline) ? r.timeline : [],
          }));
          setExpenses(mapped);
        }
      })
      .catch(() => {
        // Keep fallback state if backend is unreachable
      });
  }, [isAuthenticated]);

  const getExpenseById = (id: string) =>
    expenses.find((item) => item.id.toLowerCase() === id.toLowerCase());

  const createExpense = (input: SaveExpenseInput): ExpenseRecord => {
    const nextNum = 48 + expenses.length;
    const id = `EX-${String(nextNum).padStart(4, '0')}`;
    const now = new Date().toISOString();
    const status: ExpenseStatus = input.submitImmediately ? 'pending' : 'draft';

    const timeline = [
      {
        id: `tl-${Date.now()}-1`,
        step: 'Created' as const,
        actor: input.submittedBy,
        timestamp: now,
      },
      ...(input.submitImmediately
        ? [
            {
              id: `tl-${Date.now()}-2`,
              step: 'Submitted' as const,
              actor: input.submittedBy,
              timestamp: now,
            },
          ]
        : []),
    ];

    const record: ExpenseRecord = {
      id,
      title: input.title,
      category: input.category,
      amount: input.amount,
      currency: input.currency,
      expenseDate: input.expenseDate,
      department: input.department,
      description: input.description,
      status,
      createdAt: now,
      submittedBy: input.submittedBy,
      attachment: input.attachment,
      timeline,
    };

    setExpenses((prev) => [record, ...prev]);

    if (isAuthenticated) {
      expensioApi.expenses
        .create({
          title: input.title,
          category: input.category,
          amount: input.amount,
          currency: input.currency,
          expenseDate: input.expenseDate,
          department: input.department,
          description: input.description,
        })
        .then(async (res) => {
          const created = res.data?.data ?? res.data;
          if (created?.id) {
            if (input.submitImmediately) {
              await expensioApi.expenses.submit(String(created.id)).catch(() => {});
            }
            setExpenses((prev) =>
              prev.map((item) => (item.id === id ? { ...item, id: String(created.id) } : item))
            );
          }
        })
        .catch(() => {});
    }

    return record;
  };

  const updateExpense = (
    id: string,
    input: SaveExpenseInput
  ): ExpenseRecord | undefined => {
    let updatedRecord: ExpenseRecord | undefined;
    const now = new Date().toISOString();

    setExpenses((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: ExpenseStatus = input.submitImmediately
          ? 'pending'
          : 'draft';

        updatedRecord = {
          ...item,
          title: input.title,
          category: input.category,
          amount: input.amount,
          currency: input.currency,
          expenseDate: input.expenseDate,
          department: input.department,
          description: input.description,
          attachment: input.attachment,
          status: nextStatus,
          rejectionReason: input.submitImmediately ? undefined : item.rejectionReason,
          timeline: [
            ...item.timeline,
            {
              id: `tl-${Date.now()}-upd`,
              step: input.submitImmediately ? 'Submitted' : 'Updated',
              actor: input.submittedBy,
              timestamp: now,
              comment: input.submitImmediately
                ? 'Resubmitted for approval.'
                : 'Updated expense details.',
            },
          ],
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const submitExpense = (id: string, actor: string) => {
    const now = new Date().toISOString();
    setExpenses((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'pending',
              rejectionReason: undefined,
              timeline: [
                ...item.timeline,
                {
                  id: `tl-${Date.now()}`,
                  step: 'Submitted',
                  actor,
                  timestamp: now,
                },
              ],
            }
          : item
      )
    );
  };

  const withdrawExpense = (id: string, actor: string) => {
    const now = new Date().toISOString();
    setExpenses((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'draft',
              timeline: [
                ...item.timeline,
                {
                  id: `tl-${Date.now()}`,
                  step: 'Withdrawn',
                  actor,
                  timestamp: now,
                  comment: 'Withdrawn back to draft by requester.',
                },
              ],
            }
          : item
      )
    );
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        getExpenseById,
        createExpense,
        updateExpense,
        submitExpense,
        withdrawExpense,
        deleteExpense,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export function useExpenses(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
}
