import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { cn } from '@/utils/cn';
import { CssParticleFallback } from '@/components/three/CssParticleFallback';
import {
  shouldUseWebGL,
  useElementInView,
  usePageVisible,
  useThreeCapabilities,
} from '@/components/three/useThreeCapabilities';

interface ThreeCanvasProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'landing' | 'auth' | 'dashboard';
  skipOnMobile?: boolean;
  cameraPosition?: [number, number, number];
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  children,
  className,
  variant = 'landing',
  skipOnMobile = false,
  cameraPosition = [0, 0, 8],
}) => {
  const cap = useThreeCapabilities();
  const pageVisible = usePageVisible();
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const inView = useElementInView(node);
  const allow = shouldUseWebGL(cap, { skipOnMobile });
  const active = allow && inView && pageVisible;

  if (cap.ready && !allow) {
    return <CssParticleFallback variant={variant} className={className} />;
  }

  return (
    <div
      ref={setNode}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden no-print',
        className
      )}
    >
      {!cap.ready || !allow ? (
        <CssParticleFallback variant={variant} />
      ) : (
        <Suspense fallback={<CssParticleFallback variant={variant} />}>
          <Canvas
            frameloop={active ? 'always' : 'demand'}
            dpr={[1, 1.5]}
            gl={{
              antialias: false,
              alpha: true,
              powerPreference: 'low-power',
              stencil: false,
              depth: true,
            }}
            camera={{ position: cameraPosition, fov: 42 }}
            style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            {children}
          </Canvas>
        </Suspense>
      )}
    </div>
  );
};
