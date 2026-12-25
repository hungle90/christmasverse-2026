import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function SantaWorkshop({
  position = [-9.8, 0, 1.2],
  rotation = 0.52,
  reducedMotion = false,
}: {
  position?: [number, number, number];
  rotation?: number;
  reducedMotion?: boolean;
}) {
  const puff1 = useRef<THREE.Mesh>(null);
  const puff2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (puff1.current) {
      const p = (t * 0.45) % 1;
      puff1.current.position.y = 4.6 + p * 2.2;
      puff1.current.position.x = 1.2 + Math.sin(t + p * 3) * 0.25;
      puff1.current.scale.setScalar(0.35 + p * 0.65);
    }
    if (puff2.current) {
      const p = (t * 0.45 + 0.5) % 1;
      puff2.current.position.y = 4.6 + p * 2.2;
      puff2.current.position.x = 1.2 + Math.sin(t + p * 3 + 1.5) * 0.25;
      puff2.current.scale.setScalar(0.35 + p * 0.65);
    }
  });

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Main timber & crimson hall */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 2.7, 3.0]} />
        <meshStandardMaterial color="#991b1b" roughness={0.72} />
      </mesh>
      {/* Cream trim beams */}
      {[-2.18, 2.18].map((x) => (
        <mesh key={x} position={[x, 1.35, 1.51]}>
          <boxGeometry args={[0.18, 2.72, 0.08]} />
          <meshStandardMaterial color="#f5e6c8" roughness={0.7} />
        </mesh>
      ))}
      {/* Grand gabled roof */}
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.5, 2.0, 4]} />
        <meshStandardMaterial color="#14532d" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.15, 1.55, 4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>

      {/* Warm glowing workshop windows */}
      {[-1.3, 0, 1.3].map((x) => (
        <mesh key={x} position={[x, 1.65, 1.52]}>
          <planeGeometry args={[0.78, 0.72]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={2.3}
          />
        </mesh>
      ))}

      {/* Arched workshop door */}
      <mesh position={[0, 0.72, 1.52]}>
        <planeGeometry args={[0.92, 1.4]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>

      {/* Golden roof emblem star */}
      <mesh position={[0, 4.55, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={2.8}
          metalness={0.65}
          roughness={0.2}
        />
      </mesh>

      {/* Chimney */}
      <mesh position={[1.2, 3.9, -0.7]} castShadow>
        <boxGeometry args={[0.62, 1.55, 0.62]} />
        <meshStandardMaterial color="#64748b" roughness={0.88} />
      </mesh>
      {/* Chimney smoke puffs */}
      <mesh ref={puff1} position={[1.2, 4.9, -0.7]}>
        <sphereGeometry args={[0.32, 8, 8]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.42} />
      </mesh>
      <mesh ref={puff2} position={[1.2, 5.5, -0.7]}>
        <sphereGeometry args={[0.32, 8, 8]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.34} />
      </mesh>

      <pointLight position={[0, 2.2, 2.6]} color="#fcd34d" intensity={5.5} distance={10} />
    </group>
  );
}
