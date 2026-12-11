import React, { useMemo, useState } from 'react';
import { ClipboardList, Eye, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { formatDateTime } from '@/utils/format';

interface AuditLogEntry {
  id: string;
  actor: string;
  action: 'CREATE' | 'SUBMIT' | 'APPROVE' | 'REJECT' | 'VERIFY' | 'UPDATE';
  entity: string;
  timestamp: string;
  ipAddress: string;
  details: string;
}

const AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-901',
    actor: 'Sarah Tran',
    action: 'APPROVE',
    entity: 'Expense EX-0041',
    timestamp: '2026-12-08T14:30:00Z',
    ipAddress: '118.69.42.19',
    details: 'Approved EX-0041 (Office Supplies — 3,060,000 VND) within Q4 onboarding budget.',
  },
  {
    id: 'AUD-902',
    actor: 'Minh Le',
    action: 'VERIFY',
    entity: 'Invoice INV-001',
    timestamp: '2026-12-08T13:15:00Z',
    ipAddress: '118.69.42.44',
    details: 'Confirmed Amazon Textract OCR fields for ABC Store (Tax Code: 0314567890).',
  },
  {
    id: 'AUD-903',
    actor: 'Alex Nguyen',
    action: 'SUBMIT',
    entity: 'Expense EX-0042',
    timestamp: '2026-12-08T11:42:00Z',
    ipAddress: '14.161.22.8',
    details: 'Submitted Client Meeting expense ($85.00) with attachment receipt-client-lunch.png.',
  },
  {
    id: 'AUD-904',
    actor: 'Sarah Tran',
    action: 'REJECT',
    entity: 'Expense EX-0043',
    timestamp: '2026-12-07T11:05:00Z',
    ipAddress: '118.69.42.19',
    details: 'Rejected EX-0043 with reason: Missing itemized taxi receipt.',
  },
  {
    id: 'AUD-905',
    actor: 'Hoang Pham',
    action: 'CREATE',
    entity: 'Employee EMP-005',
    timestamp: '2026-12-06T09:10:00Z',
    ipAddress: '118.69.42.10',
    details: 'Provisioned employee Lan Do (lan.do@techviet.vn) in Marketing department.',
  },
  {
    id: 'AUD-906',
    actor: 'Hoang Pham',
    action: 'UPDATE',
    entity: 'Budget BDG-01',
    timestamp: '2026-12-05T16:50:00Z',
    ipAddress: '118.69.42.10',
    details: 'Updated Marketing Q4 Campaigns monthly threshold alert to 75%.',
  },
];

const ACTION_TONE: Record<
  AuditLogEntry['action'],
  'primary' | 'success' | 'danger' | 'info' | 'neutral'
> = {
  CREATE: 'primary',
  SUBMIT: 'info',
  APPROVE: 'success',
  VERIFY: 'success',
  REJECT: 'danger',
  UPDATE: 'neutral',
};

export const AuditLogsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AUDIT_LOGS.filter((log) => {
      if (
        q &&
        !log.actor.toLowerCase().includes(q) &&
        !log.entity.toLowerCase().includes(q) &&
        !log.details.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      return true;
    });
  }, [search, actionFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Immutable activity trace across expense submissions, approvals, OCR verification, and admin actions."
      />

      <Card padding="md">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Search Activity"
              placeholder="Search user, entity, or details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <Select
            label="Action Type"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            options={[
              { label: 'All Actions', value: 'ALL' },
              { label: 'CREATE', value: 'CREATE' },
              { label: 'SUBMIT', value: 'SUBMIT' },
              { label: 'APPROVE', value: 'APPROVE' },
              { label: 'REJECT', value: 'REJECT' },
              { label: 'VERIFY', value: 'VERIFY' },
              { label: 'UPDATE', value: 'UPDATE' },
            ]}
          />
        </div>
      </Card>

      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No audit events match your filter"
          description="Try clearing your search or action filter."
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow className="h-11 hover:bg-transparent">
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-semibold text-[#172B4D]">
                    {log.actor}
                  </TableCell>
                  <TableCell>
                    <Badge tone={ACTION_TONE[log.action]}>{log.action}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-[13px] text-[#2563EB]">
                    {log.entity}
                  </TableCell>
                  <TableCell className="text-[#64748B]">
                    {formatDateTime(log.timestamp)}
                  </TableCell>
                  <TableCell className="font-mono text-[12.5px] text-[#64748B]">
                    {log.ipAddress}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => setSelectedLog(log)}
                    >
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Modal
        open={selectedLog !== null}
        onClose={() => setSelectedLog(null)}
        title={`Audit Event ${selectedLog?.id ?? ''}`}
        footer={
          <Button variant="outline" onClick={() => setSelectedLog(null)}>
            Close
          </Button>
        }
      >
        {selectedLog && (
          <div className="space-y-3 text-[13.5px]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#64748B]">Actor</p>
                <p className="font-semibold text-[#172B4D]">{selectedLog.actor}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Action</p>
                <Badge tone={ACTION_TONE[selectedLog.action]}>
                  {selectedLog.action}
                </Badge>
              </div>
              <div>
                <p className="text-[#64748B]">Entity</p>
                <p className="font-mono font-semibold text-[#172B4D]">
                  {selectedLog.entity}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">IP Address</p>
                <p className="font-mono text-[#172B4D]">{selectedLog.ipAddress}</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="text-[12px] font-semibold uppercase text-[#64748B]">
                Event Details
              </p>
              <p className="mt-1 text-[#172B4D]">{selectedLog.details}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
