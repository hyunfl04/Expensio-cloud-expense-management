import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const NAVY = '#163A63';
const PRIMARY = '#2563EB';
const GOLD = '#F59E0B';
const SKY = '#0EA5E9';
const PAPER = '#F8FAFC';

export const CreditCardMesh: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.55}>
    <group position={position} rotation={[0.35, -0.55, 0.12]}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 1.05, 0.06]} />
        <meshStandardMaterial color={NAVY} metalness={0.35} roughness={0.28} />
      </mesh>
      <mesh position={[-0.48, 0.12, 0.04]}>
        <boxGeometry args={[0.32, 0.24, 0.02]} />
        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.22} />
      </mesh>
      <mesh position={[0.18, -0.28, 0.04]}>
        <boxGeometry args={[1.05, 0.08, 0.01]} />
        <meshStandardMaterial color={PRIMARY} roughness={0.4} />
      </mesh>
    </group>
  </Float>
);

export const CoinMesh: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <Float speed={1.4} rotationIntensity={0.8} floatIntensity={0.7}>
    <mesh position={position} rotation={[Math.PI / 2.4, 0.2, 0.4]} castShadow>
      <cylinderGeometry args={[0.28, 0.28, 0.05, 24]} />
      <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.22} />
    </mesh>
  </Float>
);

export const FolderMesh: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <Float speed={0.9} rotationIntensity={0.25} floatIntensity={0.45}>
    <group position={position} rotation={[0.4, 0.55, -0.1]}>
      <mesh>
        <boxGeometry args={[1.15, 0.82, 0.08]} />
        <meshStandardMaterial color={SKY} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-0.28, 0.5, 0]}>
        <boxGeometry args={[0.42, 0.16, 0.08]} />
        <meshStandardMaterial color={PRIMARY} roughness={0.38} />
      </mesh>
    </group>
  </Float>
);

export const InvoiceSlab: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <Float speed={1} rotationIntensity={0.28} floatIntensity={0.5}>
    <group position={position} rotation={[0.5, -0.35, 0.08]}>
      <mesh castShadow>
        <boxGeometry args={[1.05, 1.4, 0.04]} />
        <meshStandardMaterial color={PAPER} metalness={0.05} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.52, 0.025]}>
        <boxGeometry args={[1.05, 0.16, 0.01]} />
        <meshStandardMaterial color={PRIMARY} />
      </mesh>
      <mesh position={[0, 0.12, 0.025]}>
        <boxGeometry args={[0.72, 0.045, 0.008]} />
        <meshStandardMaterial color="#CBD5E1" />
      </mesh>
      <mesh position={[0, -0.02, 0.025]}>
        <boxGeometry args={[0.72, 0.045, 0.008]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
      <mesh position={[0, -0.16, 0.025]}>
        <boxGeometry args={[0.55, 0.045, 0.008]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
    </group>
  </Float>
);

export const ChartBars: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => {
  const heights = [0.35, 0.55, 0.42, 0.78, 0.62];
  return (
    <Float speed={0.8} rotationIntensity={0.2} floatIntensity={0.35}>
      <group position={position} rotation={[0.15, -0.4, 0]}>
        {heights.map((h, i) => (
          <mesh key={i} position={[(i - 2) * 0.22, h / 2 - 0.2, 0]}>
            <boxGeometry args={[0.16, h, 0.16]} />
            <meshStandardMaterial
              color={i === 3 ? PRIMARY : NAVY}
              metalness={0.2}
              roughness={0.4}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
};

interface ParticleFieldProps {
  count: number;
  color: string;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({ count, color }) => {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useFrame((_, delta) => {
    if (!points.current) return;
    points.current.rotation.y += delta * 0.04;
    points.current.rotation.x += delta * 0.01;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={color}
        size={0.035}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

export const SoftIcosahedrons: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Float speed={0.6} floatIntensity={0.4} rotationIntensity={0.4}>
      <mesh position={[-3.4, 1.6, -1.8]}>
        <icosahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.22}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
    </Float>
    <Float speed={0.7} floatIntensity={0.5} rotationIntensity={0.5}>
      <mesh position={[3.2, -1.2, -1.4]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.18}
          roughness={0.35}
        />
      </mesh>
    </Float>
    <Float speed={0.5} floatIntensity={0.35} rotationIntensity={0.3}>
      <mesh position={[2.4, 1.8, -2.2]}>
        <icosahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.16}
          roughness={0.4}
        />
      </mesh>
    </Float>
  </>
);
