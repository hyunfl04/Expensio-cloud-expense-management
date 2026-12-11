import React from 'react';
import { AlertCircle, FolderOpen, RefreshCw, ShieldAlert, FileQuestion, LogIn } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center',
      className
    )}
  >
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
      {icon ?? <FolderOpen className="h-6 w-6" />}
    </div>
    <h3 className="text-[16px] font-semibold text-[#172B4D]">{title}</h3>
    <p className="mt-1.5 max-w-md text-[14px] text-[#64748B]">{description}</p>
    {actionLabel && onAction && (
      <Button className="mt-5" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load data',
  message,
  onRetry,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-xl border border-[#DC5252]/25 bg-[#FEF2F2]/60 px-6 py-10 text-center',
      className
    )}
  >
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC5252] border border-[#DC5252]/20">
      <AlertCircle className="h-5 w-5" />
    </div>
    <h3 className="text-[16px] font-semibold text-[#172B4D]">{title}</h3>
    <p className="mt-1 max-w-md text-[14px] text-[#64748B]">{message}</p>
    {onRetry && (
      <Button
        variant="outline"
        className="mt-4"
        onClick={onRetry}
        leftIcon={<RefreshCw className="h-4 w-4" />}
      >
        Retry
      </Button>
    )}
  </div>
);

export interface SessionExpiredBannerProps {
  onSignInAgain: () => void;
}

export const SessionExpiredBanner: React.FC<SessionExpiredBannerProps> = ({
  onSignInAgain,
}) => (
  <div
    role="alert"
    className="flex flex-col gap-3 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
      <div>
        <p className="text-[14px] font-semibold text-[#172B4D]">
          Your session has expired
        </p>
        <p className="text-[13px] text-[#64748B]">
          For your company security, please sign in again to continue managing expenses and invoices.
        </p>
      </div>
    </div>
    <Button
      size="sm"
      onClick={onSignInAgain}
      leftIcon={<LogIn className="h-4 w-4" />}
    >
      Sign In Again
    </Button>
  </div>
);

export interface HttpStatusViewProps {
  code: 403 | 404;
  title: string;
  description: string;
  onBackHome: () => void;
}

export const HttpStatusView: React.FC<HttpStatusViewProps> = ({
  code,
  title,
  description,
  onBackHome,
}) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
    <div
      className={cn(
        'mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border',
        code === 403
          ? 'bg-[#FEF2F2] text-[#DC5252] border-[#DC5252]/20'
          : 'bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/20'
      )}
    >
      {code === 403 ? (
        <ShieldAlert className="h-7 w-7" />
      ) : (
        <FileQuestion className="h-7 w-7" />
      )}
    </div>
    <span className="text-[13px] font-semibold uppercase tracking-wider text-[#2563EB]">
      Error {code}
    </span>
    <h1 className="mt-2 text-[28px] font-bold tracking-tight text-[#172B4D]">
      {title}
    </h1>
    <p className="mt-2 max-w-md text-[14px] text-[#64748B]">{description}</p>
    <Button className="mt-6" onClick={onBackHome}>
      Back to Dashboard
    </Button>
  </div>
);
