import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointerParallax } from '@/components/three/useThreeCapabilities';

export const CameraParallax: React.FC<{ intensity?: number }> = ({
  intensity = 0.55,
}) => {
  const pointer = usePointerParallax();
  const { camera } = useThree();

  useFrame(() => {
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      pointer.x * intensity,
      0.045
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      pointer.y * intensity * 0.45,
      0.045
    );
    camera.lookAt(0, 0, 0);
  });

  return null;
};
