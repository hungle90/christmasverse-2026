import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function MountainPeak({
  position,
  radius,
  height,
  rotation = 0,
}: {
  position: [number, number, number];
  radius: number;
  height: number;
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Rock body */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <coneGeometry args={[radius, height, 7]} />
        <meshStandardMaterial color="#334b63" roughness={0.9} flatShading />
      </mesh>
      {/* Snow cap */}
      <mesh position={[0, height * 0.72, 0]} castShadow receiveShadow>
        <coneGeometry args={[radius * 0.48, height * 0.52, 7]} />
        <meshStandardMaterial color="#eef6ff" roughness={0.75} flatShading />
      </mesh>
    </group>
  );
}

export function TerrainAndMountains({ reducedMotion }: { reducedMotion: boolean }) {
  const iceGlowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion || !iceGlowRef.current) return;
    const mat = iceGlowRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 0.22 + Math.sin(clock.elapsedTime * 1.1) * 0.08;
  });

  return (
    <group>
      {/* Main snowy ground island */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <cylinderGeometry args={[26, 28, 1.0, 48]} />
        <meshStandardMaterial color="#e8f3ff" roughness={0.92} />
      </mesh>

      {/* Soft elevated base rim */}
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[27.5, 22, 1.6, 36]} />
        <meshStandardMaterial color="#1f3447" roughness={0.95} flatShading />
      </mesh>

      {/* Starshine Plaza stone circle */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[5.8, 6.1, 0.08, 32]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.055, 0]} receiveShadow>
        <ringGeometry args={[3.9, 4.35, 32]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Subtle snow paths linking districts */}
      <mesh position={[-5.4, 0.025, 1.2]} rotation={[0, 0.22, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.05, 1.6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
      </mesh>
      <mesh position={[5.6, 0.025, 1.4]} rotation={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.05, 1.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.025, -6.5]} receiveShadow>
        <boxGeometry args={[1.8, 0.05, 7.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
      </mesh>

      {/* Aurora Lake (frozen lake with shimmer) */}
      <group position={[6.8, 0.02, 8.6]}>
        {/* Outer snowbank */}
        <mesh rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
          <circleGeometry args={[5.2, 32]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.85} />
        </mesh>
        {/* Ice sheet */}
        <mesh ref={iceGlowRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
          <circleGeometry args={[4.3, 32]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#14b8a6"
            emissiveIntensity={0.22}
            roughness={0.14}
            metalness={0.55}
            transparent
            opacity={0.88}
          />
        </mesh>
        {/* Wooden pier */}
        <group position={[-2.9, 0.14, -2.0]} rotation={[0, -0.68, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.14, 1.1]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
          <mesh position={[1.2, 0.45, 0.42]}>
            <cylinderGeometry args={[0.06, 0.06, 0.9, 6]} />
            <meshStandardMaterial color="#5c280b" />
          </mesh>
          <mesh position={[1.2, 0.95, 0.42]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={2.2} />
          </mesh>
          <pointLight position={[1.2, 1.1, 0.42]} color="#fcd34d" intensity={2.2} distance={5.5} />
        </group>
      </group>

      {/* Snow Adventure Park sledding mound */}
      <mesh position={[11.2, 0.9, 3.8]} scale={[1.3, 0.7, 1.5]} castShadow receiveShadow>
        <dodecahedronGeometry args={[3.2, 1]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} flatShading />
      </mesh>

      {/* Santa's Mountain Range */}
      <group position={[0, 0, -14.5]}>
        <MountainPeak position={[0, 0, 0]} radius={6.5} height={11.5} rotation={0.4} />
        <MountainPeak position={[-6.8, 0, 1.5]} radius={4.8} height={8.4} rotation={1.1} />
        <MountainPeak position={[6.9, 0, 1.2]} radius={5.1} height={8.8} rotation={2.1} />
        <MountainPeak position={[-12.2, 0, 3.2]} radius={4.1} height={6.5} rotation={0.7} />
        <MountainPeak position={[12.5, 0, 2.8]} radius={4.2} height={6.8} rotation={1.7} />

        {/* Glowing Summit Beacon Chalet & Star */}
        <group position={[0, 5.2, 3.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.1, 1.4, 1.6]} />
            <meshStandardMaterial color="#991b1b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.85, 1.1, 4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.1, 0.82]}>
            <planeGeometry args={[0.7, 0.5]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.5} />
          </mesh>
          <pointLight position={[0, 1.2, 1.8]} color="#fcd34d" intensity={4.5} distance={9} />
        </group>

        {/* Golden Star above Santa's Mountain */}
        <mesh position={[0, 12.6, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={2.8}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}
