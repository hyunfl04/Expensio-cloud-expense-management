import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface InvoiceScanAnimationProps {
  active?: boolean;
  className?: string;
  compact?: boolean;
}

export const InvoiceScanAnimation: React.FC<InvoiceScanAnimationProps> = ({
  active = true,
  className,
  compact = false,
}) => {
  const reduced = useReducedMotion();
  const [fading, setFading] = useState(false);
  const [show, setShow] = useState(active);

  useEffect(() => {
    if (active) {
      setShow(true);
      setFading(false);
      return;
    }
    if (!show) return;
    setFading(true);
    const timer = window.setTimeout(() => {
      setShow(false);
      setFading(false);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [active, show]);

  if (!show || reduced) return null;

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]',
        fading && 'opacity-0 transition-opacity duration-500',
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#2563EB]/5 via-transparent to-[#0EA5E9]/10" />
      <div
        className={cn(
          'expensio-scan-line absolute left-0 right-0',
          compact ? 'h-8' : 'h-16'
        )}
      />
      <div className="absolute inset-x-6 top-4 h-px bg-[#2563EB]/20" />
      <div className="absolute inset-x-10 bottom-6 h-px bg-[#0EA5E9]/15" />
    </div>
  );
};

export const InvoiceOcrShimmer: React.FC<{ className?: string }> = ({
  className,
}) => {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <span
      aria-hidden
      className={cn('expensio-ocr-shimmer pointer-events-none absolute inset-0', className)}
    />
  );
};
