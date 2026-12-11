import React from 'react';
import { ContactShadows } from '@react-three/drei';
import { ThreeCanvas } from '@/components/three/ThreeCanvas';
import { CameraParallax } from '@/components/three/cameraParallax';
import {
  ChartBars,
  CoinMesh,
  CreditCardMesh,
  FolderMesh,
  ParticleField,
  SoftIcosahedrons,
} from '@/components/three/financeMeshes';
import FloatingInvoice from '@/components/three/FloatingInvoice';

interface FloatingFinanceObjectsProps {
  theme?: 'light' | 'navy';
  includeBackground?: boolean;
  skipOnMobile?: boolean;
}

const Scene: React.FC<{ theme: 'light' | 'navy'; includeBackground: boolean }> = ({
  theme,
  includeBackground,
}) => {
  const navy = theme === 'navy';

  return (
    <>
      <ambientLight intensity={navy ? 0.5 : 0.75} />
      <hemisphereLight
        color={navy ? '#93C5FD' : '#EFF6FF'}
        groundColor="#163A63"
        intensity={0.4}
      />
      <directionalLight
        position={[5, 7, 4]}
        intensity={navy ? 0.7 : 0.55}
        color="#FFFFFF"
      />
      {includeBackground && (
        <>
          <ParticleField count={navy ? 80 : 110} color={navy ? '#93C5FD' : '#2563EB'} />
          <SoftIcosahedrons color={navy ? '#0EA5E9' : '#2563EB'} />
        </>
      )}
      <CreditCardMesh position={navy ? [-1.6, 1.35, 0.2] : [-2.35, 1.15, 0.4]} />
      <FloatingInvoice position={navy ? [1.55, 0.85, -0.2] : [2.2, 0.95, 0.15]} />
      <CoinMesh position={navy ? [-0.2, -0.15, 1] : [-1.1, -0.55, 1.1]} />
      <CoinMesh position={navy ? [0.85, -1.1, 0.4] : [1.4, -0.85, 0.8]} />
      <FolderMesh position={navy ? [-1.35, -1.05, -0.4] : [-2.1, -1.25, -0.2]} />
      <ChartBars position={navy ? [1.35, -0.55, 0.6] : [2.45, -0.35, 0.3]} />
      <CameraParallax intensity={navy ? 0.35 : 0.6} />
      {theme === 'light' && (
        <ContactShadows
          position={[0, -2.15, 0]}
          opacity={0.22}
          scale={12}
          blur={2.4}
          far={4}
        />
      )}
    </>
  );
};

const FloatingFinanceObjects: React.FC<FloatingFinanceObjectsProps> = ({
  theme = 'light',
  includeBackground = true,
  skipOnMobile = false,
}) => (
  <ThreeCanvas
    variant={theme === 'navy' ? 'auth' : 'landing'}
    skipOnMobile={skipOnMobile}
    cameraPosition={[0, 0, 7.4]}
  >
    <Scene theme={theme} includeBackground={includeBackground} />
  </ThreeCanvas>
);

export default FloatingFinanceObjects;
