import React, { useCallback, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface ParallaxContainerProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export const ParallaxContainer: React.FC<ParallaxContainerProps> = ({
  children,
  className,
  intensity = 10,
}) => {
  const reduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (reduced) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      setOffset({ x: px * intensity, y: py * intensity * 0.6 });
    },
    [intensity, reduced]
  );

  return (
    <div
      className={cn('relative', className)}
      onMouseMove={onMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
    >
      <div
        className="relative z-[1] transform-gpu"
        style={{
          transform: reduced
            ? undefined
            : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: 'transform 220ms ease-out',
        }}
      >
        {children}
      </div>
    </div>
  );
};
