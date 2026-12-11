import React from 'react';
import { cn } from '@/utils/cn';

export interface TooltipProps {
  content: string;
  enabled?: boolean;
  side?: 'right' | 'top' | 'bottom';
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  enabled = true,
  side = 'right',
  children,
}) => {
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <div className="group/tooltip relative inline-flex w-full">
      {children}
      <div
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-[#172B4D] px-2.5 py-1.5 text-[12px] font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/tooltip:opacity-100',
          side === 'right' && 'left-full top-1/2 ml-3 -translate-y-1/2',
          side === 'top' && 'bottom-full left-1/2 mb-2 -translate-x-1/2',
          side === 'bottom' && 'top-full left-1/2 mt-2 -translate-x-1/2'
        )}
      >
        {content}
      </div>
    </div>
  );
};
