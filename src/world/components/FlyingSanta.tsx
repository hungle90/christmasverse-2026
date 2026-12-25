import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function Reindeer({
  position,
  isLead = false,
  phase = 0,
  reducedMotion = false,
}: {
  position: [number, number, number];
  isLead?: boolean;
  phase?: number;
  reducedMotion?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 5.2 + phase) * 0.12;
    groupRef.current.rotation.x = Math.sin(t * 5.2 + phase) * 0.08;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh castShadow>
        <capsuleGeometry args={[0.18, 0.42, 6, 8]} />
        <meshStandardMaterial color="#8c5a3c" roughness={0.75} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.22, 0.34]} castShadow>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color="#9c6644" roughness={0.75} />
      </mesh>
      {/* Glowing nose for lead reindeer */}
      <mesh position={[0, 0.22, 0.48]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial
          color={isLead ? '#ff3b30' : '#3b2820'}
          emissive={isLead ? '#ff3b30' : '#000000'}
          emissiveIntensity={isLead ? 2.6 : 0}
        />
      </mesh>
      {/* Antlers */}
      <mesh position={[-0.08, 0.42, 0.3]} rotation={[0.1, 0, 0.45]}>
        <cylinderGeometry args={[0.015, 0.025, 0.26, 6]} />
        <meshStandardMaterial color="#e5c69d" roughness={0.6} />
      </mesh>
      <mesh position={[0.08, 0.42, 0.3]} rotation={[0.1, 0, -0.45]}>
        <cylinderGeometry args={[0.015, 0.025, 0.26, 6]} />
        <meshStandardMaterial color="#e5c69d" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.1, -0.22, 0.16],
        [0.1, -0.22, 0.16],
        [-0.1, -0.22, -0.16],
        [0.1, -0.22, -0.16],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.032, 0.024, 0.34, 6]} />
          <meshStandardMaterial color="#6f452d" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function FlyingSanta({ reducedMotion }: { reducedMotion: boolean }) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!rigRef.current) return;
    const t = reducedMotion ? 0.8 : clock.elapsedTime * 0.16;
    const radiusX = 16.5;
    const radiusZ = 12.5;
    const x = Math.cos(t) * radiusX;
    const z = Math.sin(t) * radiusZ - 3.5;
    const y = 9.2 + Math.sin(t * 2.5) * 1.1;

    rigRef.current.position.set(x, y, z);

    const nextT = t + 0.05;
    const nx = Math.cos(nextT) * radiusX;
    const nz = Math.sin(nextT) * radiusZ - 3.5;
    const ny = 9.2 + Math.sin(nextT * 2.5) * 1.1;
    rigRef.current.lookAt(nx, ny, nz);
  });

  return (
    <group ref={rigRef} scale={0.95}>
      {/* Golden magic trail */}
      <Sparkles
        count={28}
        scale={[2.2, 1.2, 5.5]}
        position={[0, 0, -2.5]}
        size={2.6}
        speed={reducedMotion ? 0 : 0.8}
        color="#fcd34d"
      />

      {/* Sleigh base */}
      <group position={[0, 0, -0.6]}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[1.05, 0.38, 1.45]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.35} metalness={0.25} />
        </mesh>
        {/* Gold runners */}
        <mesh position={[-0.48, -0.34, 0]}>
          <boxGeometry args={[0.08, 0.07, 1.85]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.48, -0.34, 0]}>
          <boxGeometry args={[0.08, 0.07, 1.85]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Gift sack */}
        <mesh position={[0, 0.28, -0.36]}>
          <dodecahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#15803d" roughness={0.75} />
        </mesh>

        {/* Santa Claus */}
        <group position={[0, 0.28, 0.28]}>
          {/* Coat */}
          <mesh>
            <coneGeometry args={[0.28, 0.56, 10]} />
            <meshStandardMaterial color="#dc2626" roughness={0.55} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#fde6d2" roughness={0.6} />
          </mesh>
          {/* Beard */}
          <mesh position={[0, 0.25, 0.11]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.85} />
          </mesh>
          {/* Hat */}
          <mesh position={[0, 0.5, -0.02]} rotation={[-0.2, 0, 0]}>
            <coneGeometry args={[0.15, 0.28, 10]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.62, -0.07]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      </group>

      {/* Reins */}
      <mesh position={[-0.24, 0.05, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.2, 4]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      <mesh position={[0.24, 0.05, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.2, 4]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>

      {/* Reindeer team */}
      <Reindeer position={[-0.45, 0.05, 1.45]} phase={0} reducedMotion={reducedMotion} />
      <Reindeer position={[0.45, 0.05, 1.45]} phase={1.2} reducedMotion={reducedMotion} />
      <Reindeer position={[-0.45, 0.1, 2.65]} phase={2.1} reducedMotion={reducedMotion} />
      <Reindeer position={[0.45, 0.1, 2.65]} phase={3.3} reducedMotion={reducedMotion} />
      <Reindeer position={[0, 0.14, 3.85]} isLead phase={4.1} reducedMotion={reducedMotion} />
    </group>
  );
}
