import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  FileEdit,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import type { BusinessStatus } from '@/types';

interface StatusConfig {
  label: string;
  classes: string;
  dotColor: string;
  icon: React.ReactNode;
}

const STATUS_MAP: Record<BusinessStatus, StatusConfig> = {
  approved: {
    label: 'Approved',
    classes: 'bg-[#ECFDF5] text-[#16A36A] border-[#16A36A]/25',
    dotColor: 'bg-[#16A36A]',
    icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />,
  },
  verified: {
    label: 'Verified',
    classes: 'bg-[#ECFDF5] text-[#16A36A] border-[#16A36A]/25',
    dotColor: 'bg-[#16A36A]',
    icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />,
  },
  pending: {
    label: 'Pending',
    classes: 'bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/30',
    dotColor: 'bg-[#F59E0B]',
    icon: <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />,
  },
  needs_review: {
    label: 'Needs Review',
    classes: 'bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/30',
    dotColor: 'bg-[#F59E0B]',
    icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-[#FEF2F2] text-[#DC5252] border-[#DC5252]/25',
    dotColor: 'bg-[#DC5252]',
    icon: <XCircle className="h-3.5 w-3.5 shrink-0" />,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-[#FEF2F2] text-[#DC5252] border-[#DC5252]/25',
    dotColor: 'bg-[#DC5252]',
    icon: <XCircle className="h-3.5 w-3.5 shrink-0" />,
  },
  processing: {
    label: 'Processing',
    classes: 'bg-[#F0F9FF] text-[#0284C7] border-[#0EA5E9]/30',
    dotColor: 'bg-[#0EA5E9]',
    icon: <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#0EA5E9]" />,
  },
  draft: {
    label: 'Draft',
    classes: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    dotColor: 'bg-[#64748B]',
    icon: <FileEdit className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />,
  },
};

export interface StatusBadgeProps {
  status: BusinessStatus;
  showIcon?: boolean;
  className?: string;
}

/**
 * Always pairs color with explicit text label & icon (never color-only status signaling).
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showIcon = true,
  className,
}) => {
  const config = STATUS_MAP[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium leading-none whitespace-nowrap',
        config.classes,
        className
      )}
    >
      {showIcon ? (
        config.icon
      ) : (
        <span className={cn('h-1.5 w-1.5 rounded-full', config.dotColor)} />
      )}
      <span>{config.label}</span>
    </span>
  );
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

const TONE_MAP: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  primary: 'bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/20',
  success: 'bg-[#ECFDF5] text-[#16A36A] border-[#16A36A]/25',
  warning: 'bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/30',
  danger: 'bg-[#FEF2F2] text-[#DC5252] border-[#DC5252]/25',
  info: 'bg-[#F0F9FF] text-[#0284C7] border-[#0EA5E9]/30',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  className,
  children,
  ...props
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-medium',
      TONE_MAP[tone],
      className
    )}
    {...props}
  >
    {children}
  </span>
);
