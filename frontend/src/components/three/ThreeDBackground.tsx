import React from 'react';
import { ThreeCanvas } from '@/components/three/ThreeCanvas';
import { CameraParallax } from '@/components/three/cameraParallax';
import {
  ParticleField,
  SoftIcosahedrons,
} from '@/components/three/financeMeshes';

interface ThreeDBackgroundProps {
  variant?: 'landing' | 'auth' | 'dashboard';
  skipOnMobile?: boolean;
}

const Scene: React.FC<{ variant: NonNullable<ThreeDBackgroundProps['variant']> }> = ({
  variant,
}) => {
  const particleCount = variant === 'dashboard' ? 32 : variant === 'auth' ? 70 : 100;
  const particleColor = variant === 'auth' ? '#93C5FD' : '#2563EB';
  const geoColor = variant === 'auth' ? '#0EA5E9' : '#2563EB';

  return (
    <>
      <ambientLight intensity={variant === 'auth' ? 0.55 : 0.7} />
      <hemisphereLight
        color="#EFF6FF"
        groundColor="#163A63"
        intensity={variant === 'auth' ? 0.45 : 0.35}
      />
      <directionalLight position={[4, 6, 5]} intensity={0.45} color="#FFFFFF" />
      <ParticleField count={particleCount} color={particleColor} />
      {variant !== 'dashboard' && <SoftIcosahedrons color={geoColor} />}
      {variant !== 'dashboard' && <CameraParallax intensity={0.4} />}
    </>
  );
};

const ThreeDBackground: React.FC<ThreeDBackgroundProps> = ({
  variant = 'landing',
  skipOnMobile = false,
}) => (
  <ThreeCanvas variant={variant} skipOnMobile={skipOnMobile}>
    <Scene variant={variant} />
  </ThreeCanvas>
);

export default ThreeDBackground;
