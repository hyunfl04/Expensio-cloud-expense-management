import React from 'react';
import { MotionWrapper } from '@/components/three/MotionWrapper';
import { ThreeDCard } from '@/components/three/ThreeDCard';
import { Card } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  iconTone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  motionDelay?: number;
}

const TONE_CLASSES: Record<NonNullable<StatCardProps['iconTone']>, string> = {
  primary: 'bg-[#EFF6FF] text-[#2563EB]',
  success: 'bg-[#ECFDF5] text-[#16A36A]',
  warning: 'bg-[#FFFBEB] text-[#F59E0B]',
  danger: 'bg-[#FEF2F2] text-[#DC5252]',
  info: 'bg-[#F0F9FF] text-[#0EA5E9]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  iconTone = 'primary',
  motionDelay = 0,
}) => (
  <MotionWrapper delay={motionDelay}>
    <ThreeDCard>
      <Card padding="md" className="transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[#64748B] truncate">{label}</p>
            <p className="mt-2 text-[22px] sm:text-[24px] font-bold tracking-tight text-[#172B4D] truncate">
              {value}
            </p>
          </div>
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              TONE_CLASSES[iconTone]
            )}
          >
            {icon}
          </div>
        </div>
        {subtitle && (
          <p className="mt-3 text-[12px] text-[#64748B] truncate">{subtitle}</p>
        )}
      </Card>
    </ThreeDCard>
  </MotionWrapper>
);
