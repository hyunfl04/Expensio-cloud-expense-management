import React from 'react';
import { cn } from '@/utils/cn';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  primaryAction?: React.ReactNode;
  secondaryActions?: React.ReactNode;
  className?: string;
}

/**
 * Consistent page header enforcing spec typography (26-30px title)
 * and a single clear primary action per screen.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  primaryAction,
  secondaryActions,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
      className
    )}
  >
    <div className="min-w-0">
      <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#172B4D] leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-1 text-[14px] text-[#64748B]">{subtitle}</p>
      )}
    </div>

    {(secondaryActions || primaryAction) && (
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        {secondaryActions}
        {primaryAction}
      </div>
    )}
  </div>
);
