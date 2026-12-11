import React from 'react';
import { cn } from '@/utils/cn';

interface CssParticleFallbackProps {
  variant?: 'landing' | 'auth' | 'dashboard';
  className?: string;
}

export const CssParticleFallback: React.FC<CssParticleFallbackProps> = ({
  variant = 'landing',
  className,
}) => {
  const isNavy = variant === 'auth';

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden no-print',
        className
      )}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: isNavy
            ? 'radial-gradient(circle at 20% 20%, #2563EB 0%, transparent 50%), radial-gradient(circle at 80% 85%, #0EA5E9 0%, transparent 45%)'
            : 'radial-gradient(circle at 18% 22%, rgba(37,99,235,0.16) 0%, transparent 42%), radial-gradient(circle at 82% 78%, rgba(14,165,233,0.12) 0%, transparent 40%)',
        }}
      />
      <div
        className={cn(
          'absolute -left-10 top-16 h-40 w-40 rounded-full blur-3xl',
          isNavy ? 'bg-[#0EA5E9]/20' : 'bg-[#2563EB]/10'
        )}
      />
      <div
        className={cn(
          'absolute right-8 bottom-10 h-32 w-32 rounded-full blur-3xl',
          isNavy ? 'bg-[#2563EB]/25' : 'bg-[#0EA5E9]/10'
        )}
      />
    </div>
  );
};
