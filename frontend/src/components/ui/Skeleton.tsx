import React from 'react';
import { cn } from '@/utils/cn';

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn('animate-pulse rounded-lg bg-[#E2E8F0]/75', className)}
    {...props}
  />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-9 rounded-lg" />
    </div>
    <Skeleton className="h-7 w-36" />
    <Skeleton className="h-3.5 w-24" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 6,
}) => (
  <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
    <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {Array.from({ length: columns }).map((_, idx) => (
        <Skeleton key={idx} className="h-3.5 w-20" />
      ))}
    </div>
    <div className="divide-y divide-[#E2E8F0]">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="h-[60px] px-4 flex items-center gap-4"
        >
          {Array.from({ length: columns }).map((__, colIdx) => (
            <Skeleton
              key={colIdx}
              className={cn('h-4 flex-1', colIdx === 0 && 'max-w-[90px]')}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);
