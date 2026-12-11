import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  FileWarning,
  ScanLine,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Button, Card, EmptyState } from '@/components/ui';
import { useApp, type NotificationType } from '@/contexts/AppContext';

const TYPE_META: Record<
  NotificationType,
  { icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  expense_approved: {
    icon: CheckCircle2,
    tone: 'bg-[#ECFDF5] text-[#16A36A]',
  },
  expense_rejected: {
    icon: XCircle,
    tone: 'bg-[#FEF2F2] text-[#DC5252]',
  },
  approval_request: {
    icon: Clock,
    tone: 'bg-[#FFFBEB] text-[#F59E0B]',
  },
  ocr_completed: {
    icon: ScanLine,
    tone: 'bg-[#F0F9FF] text-[#0EA5E9]',
  },
  ocr_failed: {
    icon: FileWarning,
    tone: 'bg-[#FEF2F2] text-[#DC5252]',
  },
  budget_warning: {
    icon: AlertTriangle,
    tone: 'bg-[#FFFBEB] text-[#F59E0B]',
  },
};

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visibleItems = useMemo(
    () =>
      filter === 'unread'
        ? notifications.filter((item) => item.unread)
        : notifications,
    [notifications, filter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Real-time alerts for expense approvals, invoice OCR, and budget thresholds."
        primaryAction={
          <Button
            variant="outline"
            disabled={unreadCount === 0}
            leftIcon={<CheckCheck className="h-4 w-4" />}
            onClick={() => {
              markAllNotificationsRead();
              toast.success('All notifications marked as read');
            }}
          >
            Mark All as Read
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-[#2563EB] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#172B4D]'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
            filter === 'unread'
              ? 'bg-[#2563EB] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#172B4D]'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You're all caught up!"
          description="There are no unread notifications right now."
          actionLabel={filter === 'unread' ? 'View All Notifications' : undefined}
          onAction={() => setFilter('all')}
        />
      ) : (
        <Card padding="none" className="divide-y divide-[#E2E8F0]">
          {visibleItems.map((item) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${
                  item.unread ? 'bg-[#EFF6FF]/40' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14px] font-semibold text-[#172B4D]">
                        {item.title}
                      </p>
                      {item.unread && <Badge tone="primary">New</Badge>}
                      <span className="text-[12px] text-[#64748B]">
                        · {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[#64748B]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={item.link}
                    onClick={() => markNotificationRead(item.id)}
                  >
                    <Button size="sm" variant="outline">
                      Open
                    </Button>
                  </Link>
                  {item.unread && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      Mark as Read
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
};
