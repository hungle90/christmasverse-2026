import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function GiantChristmasTree({ reducedMotion }: { reducedMotion: boolean }) {
  const starRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion || !starRef.current) return;
    starRef.current.rotation.y = clock.elapsedTime * 0.7;
    starRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.2) * 0.08);
  });

  const ornaments: Array<{ pos: [number, number, number]; color: string }> = [
    { pos: [1.45, 2.2, 0.9], color: '#f87171' },
    { pos: [-1.35, 2.4, 0.95], color: '#fbbf24' },
    { pos: [0.3, 2.3, 1.65], color: '#38bdf8' },
    { pos: [-0.4, 2.25, -1.6], color: '#f472b6' },
    { pos: [1.1, 3.6, 0.75], color: '#fde047' },
    { pos: [-1.05, 3.8, -0.75], color: '#fb7185' },
    { pos: [0.15, 3.9, 1.25], color: '#34d399' },
    { pos: [-0.85, 5.1, 0.55], color: '#60a5fa' },
    { pos: [0.8, 5.2, -0.5], color: '#fb923c' },
    { pos: [0.45, 6.2, 0.5], color: '#f43f5e' },
    { pos: [-0.45, 6.3, -0.45], color: '#fde047' },
  ];

  return (
    <group position={[0, 0, 0]}>
      {/* Tree trunk */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.58, 1.7, 10]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </mesh>

      {/* Pine tiers */}
      {[
        { y: 2.35, r: 2.55, h: 2.4, c: '#0f5c43' },
        { y: 3.85, r: 2.05, h: 2.2, c: '#116b4d' },
        { y: 5.25, r: 1.52, h: 2.0, c: '#137a57' },
        { y: 6.45, r: 1.0, h: 1.65, c: '#168962' },
      ].map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 12]} />
            <meshStandardMaterial color={tier.c} roughness={0.78} flatShading />
          </mesh>
          {/* Golden garland ring */}
          <mesh position={[0, -tier.h * 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[tier.r * 0.78, 0.055, 8, 28]} />
            <meshStandardMaterial
              color="#fcd34d"
              emissive="#f59e0b"
              emissiveIntensity={0.9}
              metalness={0.6}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}

      {/* Ornaments */}
      {ornaments.map((o, idx) => (
        <mesh key={idx} position={o.pos} castShadow>
          <sphereGeometry args={[0.17, 12, 12]} />
          <meshStandardMaterial
            color={o.color}
            emissive={o.color}
            emissiveIntensity={0.35}
            metalness={0.55}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Glowing golden star topper with soft additive bloom halo */}
      <mesh ref={starRef} position={[0, 7.6, 0]}>
        <octahedronGeometry args={[0.58, 0]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={3.2}
          metalness={0.7}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, 7.6, 0]}>
        <sphereGeometry args={[1.15, 16, 16]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <pointLight position={[0, 7.6, 0]} color="#fde047" intensity={6} distance={14} />
      <pointLight position={[0, 3.2, 2.2]} color="#fcd34d" intensity={5} distance={11} />
    </group>
  );
}

export function GiftBox({
  position,
  size = [0.65, 0.55, 0.65],
  color = '#dc2626',
  ribbon = '#fcd34d',
  rotation = 0,
}: {
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
  ribbon?: string;
  rotation?: number;
}) {
  return (
    <group position={[position[0], position[1] + size[1] / 2, position[2]]} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh>
        <boxGeometry args={[size[0] + 0.03, size[1] + 0.03, size[2] * 0.22]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[size[0] * 0.22, size[1] + 0.03, size[2] + 0.03]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function WoodenHouse({
  position,
  rotation = 0,
  wallColor = '#8c5a3c',
  roofColor = '#b91c1c',
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  wallColor?: string;
  roofColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {/* Walls */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.8, 1.9]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.95, 1.35, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.75} />
      </mesh>
      {/* Snow cap on roof */}
      <mesh position={[0, 2.48, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.72, 1.0, 4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>
      {/* Warm glowing windows */}
      {[-0.52, 0.52].map((x) => (
        <mesh key={x} position={[x, 1.0, 0.96]}>
          <planeGeometry args={[0.45, 0.48]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={2.1}
          />
        </mesh>
      ))}
      {/* Door */}
      <mesh position={[0, 0.48, 0.96]}>
        <planeGeometry args={[0.48, 0.92]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.62, 2.6, -0.4]} castShadow>
        <boxGeometry args={[0.36, 0.85, 0.36]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function MarketStall({
  position,
  rotation = 0,
  awningColor = '#dc2626',
}: {
  position: [number, number, number];
  rotation?: number;
  awningColor?: string;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Base counter */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.96, 1.0]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Posts */}
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 1.35, -0.35]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 6]} />
          <meshStandardMaterial color="#5c280b" />
        </mesh>
      ))}
      {/* Striped awning */}
      <mesh position={[0, 1.95, 0.05]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.14, 1.35]} />
        <meshStandardMaterial color={awningColor} roughness={0.65} />
      </mesh>
      <mesh position={[0, 2.02, 0.05]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[2.02, 0.06, 0.48]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Warm hanging lamp */}
      <mesh position={[0, 1.62, 0.15]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.6} />
      </mesh>
      <GiftBox position={[-0.4, 0.96, 0.1]} size={[0.32, 0.28, 0.32]} color="#2563eb" />
      <GiftBox position={[0.35, 0.96, -0.05]} size={[0.28, 0.24, 0.28]} color="#16a34a" />
    </group>
  );
}

export function Snowman({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.96, 0]} castShadow>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.36, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.88} />
      </mesh>
      {/* Carrot nose */}
      <mesh position={[0, 1.36, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.045, 0.22, 6]} />
        <meshStandardMaterial color="#f97316" roughness={0.6} />
      </mesh>
      {/* Scarf */}
      <mesh position={[0, 1.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.055, 8, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Top hat */}
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.05, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.3, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function CandyCane({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 1.8, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      {[0.3, 0.8, 1.3].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.18, 10]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0.26, 1.8, 0]}>
        <torusGeometry args={[0.26, 0.11, 8, 14, Math.PI]} />
        <meshStandardMaterial color="#ef4444" roughness={0.35} />
      </mesh>
    </group>
  );
}

export function PineTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.18, 0.7, 7]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.92, 1.3, 8]} />
        <meshStandardMaterial color="#14532d" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.78, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.68, 1.1, 8]} />
        <meshStandardMaterial color="#166534" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 2.25, 0]}>
        <coneGeometry args={[0.38, 0.55, 8]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

export function LampPost({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 2.2, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.28, 0]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.8} />
      </mesh>
      <mesh position={[0, 2.28, 0]}>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
