import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PORTAL_PLACEMENTS, type PortalPlacement } from '../portals';
import { getExperienceBySlug } from '../../experiences/registry';
import { useProgressStore } from '../../stores/useProgressStore';

function PortalArch({
  placement,
  isNearby,
  isSelected,
  reducedMotion,
  onSelect,
}: {
  placement: PortalPlacement;
  isNearby: boolean;
  isSelected: boolean;
  reducedMotion: boolean;
  onSelect: (slug: string) => void;
}) {
  const discRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const manifest = getExperienceBySlug(placement.slug);
  const completed = useProgressStore((s) => Boolean(s.records[placement.slug]?.completed));

  const accent = manifest?.accentColor ?? '#67e8f9';

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime + placement.day * 0.6;
    if (discRef.current) {
      discRef.current.rotation.z = t * 0.45;
    }
    if (crystalRef.current) {
      crystalRef.current.position.y = 2.05 + Math.sin(t * 2.2) * 0.1;
      crystalRef.current.rotation.y = t * 0.9;
    }
  });

  const highlight = isNearby || isSelected;

  return (
    <group
      position={placement.position}
      rotation={[0, placement.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(placement.slug);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Frosted pedestal */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.88, 1.0, 0.12, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>

      {/* Proximity / completion ground ring */}
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, highlight ? 1.18 : 1.06, 24]} />
        <meshStandardMaterial
          color={completed ? '#34d399' : accent}
          emissive={completed ? '#10b981' : accent}
          emissiveIntensity={highlight ? 2.4 : 1.0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Golden frosted portal archway */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <torusGeometry args={[0.76, 0.095, 10, 26, Math.PI * 2]} />
        <meshStandardMaterial
          color={completed ? '#6ee7b7' : '#fcd34d'}
          emissive={highlight ? accent : '#f59e0b'}
          emissiveIntensity={highlight ? 1.1 : 0.3}
          metalness={0.65}
          roughness={0.28}
        />
      </mesh>

      {/* Swirling magical energy disc */}
      <mesh ref={discRef} position={[0, 0.96, 0]}>
        <circleGeometry args={[0.66, 20]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={highlight ? 1.9 : 1.15}
          transparent
          opacity={highlight ? 0.78 : 0.55}
          side={THREE.DoubleSide}
          roughness={0.2}
        />
      </mesh>

      {/* Floating day crystal topper */}
      <mesh ref={crystalRef} position={[0, 2.05, 0]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial
          color={completed ? '#34d399' : '#fef08a'}
          emissive={completed ? '#10b981' : accent}
          emissiveIntensity={2.2}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function MagicalPortals({
  nearestSlug,
  selectedSlug,
  reducedMotion,
  onSelectPortal,
}: {
  nearestSlug: string | null;
  selectedSlug: string | null;
  reducedMotion: boolean;
  onSelectPortal: (slug: string) => void;
}) {
  return (
    <group>
      {PORTAL_PLACEMENTS.map((placement) => (
        <PortalArch
          key={placement.slug}
          placement={placement}
          isNearby={nearestSlug === placement.slug}
          isSelected={selectedSlug === placement.slug}
          reducedMotion={reducedMotion}
          onSelect={onSelectPortal}
        />
      ))}
    </group>
  );
}
