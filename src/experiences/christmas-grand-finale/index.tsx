import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Star } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { useProgressStore } from '../../stores/useProgressStore';
import { SkyAndAurora } from '../../world/components/SkyAndAurora';
import { GiantChristmasTree } from '../../world/components/FestiveProps';
import { FlyingSanta } from '../../world/components/FlyingSanta';
import { Snowfall } from '../../world/components/Snowfall';
import type { ExperienceComponentProps } from '../loader';

function FireworkBurst({
  origin,
  color,
  phase,
  reducedMotion,
}: {
  origin: [number, number, number];
  color: string;
  phase: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const dirs = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const theta = (i / 16) * Math.PI * 2;
        const phi = ((i % 4) - 1.5) * 0.48;
        return [
          Math.cos(theta) * Math.cos(phi),
          Math.sin(phi) + 0.25,
          Math.sin(theta) * Math.cos(phi),
        ] as [number, number, number];
      }),
    [],
  );

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || reducedMotion) return;
    const p = ((clock.elapsedTime * 0.55 + phase) % 1);
    const radius = p * 3.4;
    g.children.forEach((child, i) => {
      const d = dirs[i];
      child.position.set(d[0] * radius, d[1] * radius - p * p * 1.1, d[2] * radius);
      child.scale.setScalar(Math.max(0.05, (1 - p) * 1.2));
    });
  });

  return (
    <group ref={ref} position={origin}>
      {dirs.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.14, 6, 6]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}

function FinaleCamera({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame(({ camera, clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime * 0.14;
    camera.position.set(Math.cos(t) * 17, 7.8 + Math.sin(t * 1.6) * 1.5, Math.sin(t) * 17);
    camera.lookAt(0, 4.2, 0);
  });
  return null;
}

export default function ChristmasGrandFinale({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const records = useProgressStore((s) => s.records);
  const completedStars = Object.values(records).filter((r) => r.completed).length;

  useEffect(() => {
    sdk?.markVisited();
    sdk?.markCompleted(completedStars * 50 + 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  return (
    <div className="relative h-[calc(100vh-4rem)] min-h-[600px] w-full overflow-hidden bg-[#040f1b]">
      <Canvas camera={{ position: [17, 8, 17], fov: 46 }}>
        <color attach="background" args={['#040f1b']} />
        <ambientLight intensity={0.4} />
        <hemisphereLight args={['#a5f3fc', '#0f172a', 0.65]} />
        <directionalLight position={[10, 18, 12]} intensity={1.1} color="#e0f2fe" />

        <SkyAndAurora quality={sdk.quality} reducedMotion={sdk.reducedMotion} />

        {/* Snowy finale ground */}
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <cylinderGeometry args={[20, 22, 1, 48]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
        </mesh>

        {/* Golden light wave ring */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.5, 4.1, 48]} />
          <meshStandardMaterial color="#fcd34d" emissive="#f59e0b" emissiveIntensity={2.2} side={THREE.DoubleSide} />
        </mesh>

        <GiantChristmasTree reducedMotion={sdk.reducedMotion} />
        <FlyingSanta reducedMotion={sdk.reducedMotion} />
        <Snowfall quality={sdk.quality} reducedMotion={sdk.reducedMotion} />

        {/* Fireworks (extra golden bursts unlocked with achievement stars) */}
        <FireworkBurst origin={[-6, 9, -5]} color="#fde047" phase={0} reducedMotion={sdk.reducedMotion} />
        <FireworkBurst origin={[6.5, 10.5, -4]} color="#34d399" phase={0.35} reducedMotion={sdk.reducedMotion} />
        <FireworkBurst origin={[0, 12, -8]} color="#f472b6" phase={0.7} reducedMotion={sdk.reducedMotion} />
        {completedStars >= 3 && (
          <FireworkBurst origin={[-3, 11.5, 4]} color="#38bdf8" phase={0.2} reducedMotion={sdk.reducedMotion} />
        )}
        {completedStars >= 6 && (
          <FireworkBurst origin={[4, 12.2, 5]} color="#fcd34d" phase={0.55} reducedMotion={sdk.reducedMotion} />
        )}

        <Sparkles count={90} scale={[24, 14, 24]} position={[0, 6, 0]} size={2.6} color="#fde047" />
        <FinaleCamera reducedMotion={sdk.reducedMotion} />
      </Canvas>

      {/* Bilingual Celebration Overlay */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between p-6 text-center">
        <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between">
          <Link
            to="/"
            className="glass-panel inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('studio.backToVillage')}
          </Link>
          <span className="glass-panel inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-amber-200">
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            {completedStars}/24 {t('card.completed')}
          </span>
        </div>

        <div className="animate-fade-in">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-6xl">
            {t('homepageNs.title')}
          </h1>
          <p className="mt-3 font-display text-2xl font-medium text-amber-200 drop-shadow sm:text-3xl">
            {t('homepageNs.subtitle')}
          </p>
        </div>

        <div />
      </div>
    </div>
  );
}
