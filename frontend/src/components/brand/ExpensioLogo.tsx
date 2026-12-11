import React from 'react';
import { cn } from '@/utils/cn';

interface ExpensioLogoProps {
  variant?: 'dark' | 'light';
  collapsed?: boolean;
  showTagline?: boolean;
  className?: string;
}

/**
 * Minimal cloud + wallet/document emblem for Expensio.
 * Designed to stay crisp both at full width and inside a 76px collapsed sidebar.
 */
export const ExpensioLogo: React.FC<ExpensioLogoProps> = ({
  variant = 'dark',
  collapsed = false,
  showTagline = false,
  className,
}) => {
  const isLightOnDark = variant === 'light';

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm transition-transform',
          isLightOnDark
            ? 'bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white ring-1 ring-white/20'
            : 'bg-gradient-to-br from-[#163A63] to-[#2563EB] text-white'
        )}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Cloud silhouette */}
          <path
            d="M7.5 18.5H17C19.2091 18.5 21 16.7091 21 14.5C21 12.4827 19.5067 10.8141 17.5646 10.5416C16.9061 7.65794 14.3247 5.5 11.25 5.5C7.79822 5.5 5 8.29822 5 11.75C5 12.0127 5.01619 12.2716 5.04765 12.5258C3.84824 13.0956 3 14.3168 3 15.75C3 17.2688 4.23122 18.5 5.75 18.5H7.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Minimal wallet / invoice card inset */}
          <rect
            x="8"
            y="10.5"
            width="8.5"
            height="6"
            rx="1.5"
            fill="#FFFFFF"
          />
          <circle cx="14.25" cy="13.5" r="0.9" fill="#2563EB" />
          <path
            d="M9.75 12.5H12.25"
            stroke="#163A63"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[19px] font-bold tracking-tight',
              isLightOnDark ? 'text-white' : 'text-[#172B4D]'
            )}
          >
            Expensio
          </span>
          {showTagline && (
            <span
              className={cn(
                'mt-1 text-[11px] font-medium tracking-wide',
                isLightOnDark ? 'text-blue-100/80' : 'text-[#64748B]'
              )}
            >
              Simplify Expenses. Empower Decisions.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
