import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type BranchPattern = 'spire' | 'cluster' | 'lotus';

interface CrystalSeed {
  id: string;
  x: number;
  z: number;
  color: string;
  pattern: BranchPattern;
  branches: number;
  seed: number;
  plantedAt: number;
}

const CRYSTAL_COLORS = [
  '#22d3ee',
  '#34d399',
  '#a78bfa',
  '#f472b6',
  '#fcd34d',
  '#60a5fa',
];

const INITIAL_SEEDS: CrystalSeed[] = [
  { id: 'c1', x: -1.4, z: -0.6, color: '#22d3ee', pattern: 'spire', branches: 3, seed: 1.2, plantedAt: 0 },
  { id: 'c2', x: 1.3, z: 0.4, color: '#a78bfa', pattern: 'cluster', branches: 4, seed: 2.5, plantedAt: 0 },
  { id: 'c3', x: 0.1, z: -1.5, color: '#34d399', pattern: 'lotus', branches: 5, seed: 3.8, plantedAt: 0 },
];

function GrowingCrystal({
  item,
  glowIntensity,
  reducedMotion,
}: {
  item: CrystalSeed;
  glowIntensity: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const growthRef = useRef(item.plantedAt === 0 ? 1 : 0.05);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    if (growthRef.current < 1) {
      growthRef.current = Math.min(1, growthRef.current + Math.min(delta, 0.05) * 0.85);
    }
    const eased = 1 - Math.pow(1 - growthRef.current, 3);
    const pulse = reducedMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 2.1 + item.seed) * 0.04;
    g.scale.set(eased, eased * pulse, eased);
  });

  const baseHeight = item.pattern === 'spire' ? 1.85 : item.pattern === 'cluster' ? 1.45 : 1.1;
  const branchAngles = Array.from({ length: item.branches }, (_, i) => (i / item.branches) * Math.PI * 2 + item.seed);

  return (
    <group ref={groupRef} position={[item.x, 0, item.z]}>
      {/* Main spire */}
      <mesh position={[0, baseHeight * 0.5, 0]} castShadow>
        <coneGeometry args={[item.pattern === 'lotus' ? 0.34 : 0.28, baseHeight, 6]} />
        <meshStandardMaterial
          color={item.color}
          emissive={item.color}
          emissiveIntensity={glowIntensity}
          roughness={0.18}
          metalness={0.35}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Branching crystal shards */}
      {branchAngles.map((angle, idx) => {
        const tilt =
          item.pattern === 'lotus' ? 0.78 : item.pattern === 'cluster' ? 0.48 : 0.28;
        const h = baseHeight * (0.45 + ((idx * 17) % 10) * 0.03);
        const r = item.pattern === 'lotus' ? 0.2 : 0.16;
        return (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh
              position={[Math.sin(tilt) * h * 0.45, Math.cos(tilt) * h * 0.42, 0]}
              rotation={[0, 0, -tilt]}
              castShadow
            >
              <coneGeometry args={[r, h, 5]} />
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={glowIntensity * 0.85}
                roughness={0.22}
                metalness={0.3}
                transparent
                opacity={0.86}
              />
            </mesh>
          </group>
        );
      })}

      {/* Soft local light pool */}
      <pointLight
        position={[0, 0.9, 0]}
        color={item.color}
        intensity={glowIntensity * 1.4}
        distance={4.8}
      />
    </group>
  );
}

export default function CrystalGarden({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const saved = sdk?.progress.data?.seeds as CrystalSeed[] | undefined;
  const [seeds, setSeeds] = useState<CrystalSeed[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_SEEDS,
  );
  const [selectedColor, setSelectedColor] = useState(CRYSTAL_COLORS[0]);
  const [pattern, setPattern] = useState<BranchPattern>('spire');
  const [branches, setBranches] = useState(4);
  const [glowIntensity, setGlowIntensity] = useState(0.95);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const plantAt = (x: number, z: number) => {
    if (Math.hypot(x, z) > 4.4) return;
    const next: CrystalSeed = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      color: selectedColor,
      pattern,
      branches,
      seed: Math.random() * 10,
      plantedAt: Date.now(),
    };
    setSeeds((prev) => [...prev.slice(-27), next]);
    sdk.playChime(523.25 + Math.random() * 260, 0.22);
  };

  const handleSave = () => {
    sdk.setCustomData('seeds', seeds);
    sdk.markCompleted(seeds.length * 10);
  };

  const handleReset = () => {
    setSeeds(INITIAL_SEEDS);
    sdk.setCustomData('seeds', INITIAL_SEEDS);
  };

  return (
    <CreativeStudioFrame
      day={1}
      title={t(`experiences.${slug}.title`)}
      accentColor="#67e8f9"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-crystal-garden.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-5 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('studio.crystal.hint')}
          </p>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.crystal.color')}
            </p>
            <div className="flex flex-wrap gap-2">
              {CRYSTAL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  onClick={() => setSelectedColor(c)}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    selectedColor === c ? 'scale-110 border-white' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.crystal.pattern')}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['spire', 'cluster', 'lotus'] as BranchPattern[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPattern(p)}
                  className={`rounded-xl px-2 py-2 text-xs font-semibold capitalize transition ${
                    pattern === p
                      ? 'bg-cyan-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.crystal.patterns.${p}`)}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('studio.crystal.branches')}</span>
              <span className="font-mono text-cyan-200">{branches}</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={branches}
              onChange={(e) => setBranches(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('studio.crystal.glow')}</span>
              <span className="font-mono text-cyan-200">{Math.round(glowIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.2}
              step={0.1}
              value={glowIntensity}
              onChange={(e) => setGlowIntensity(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </label>

          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300">
            <span>
              {t('studio.crystal.count', { count: seeds.length })}
            </span>
            <button
              type="button"
              onClick={() => setSeeds((prev) => prev.slice(0, -1))}
              disabled={seeds.length === 0}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1 text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t('studio.undo')}
            </button>
          </div>
        </div>
      }
    >
      <Canvas
        shadows={sdk.quality !== 'low'}
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [6.5, 4.8, 7.2], fov: 42 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#06101e']} />
        <fog attach="fog" args={['#06101e', 14, 34]} />
        <ambientLight intensity={0.35} />
        <hemisphereLight args={['#a5f3fc', '#0f172a', 0.65]} />
        <directionalLight position={[6, 12, 8]} intensity={0.9} color="#e0f2fe" castShadow />

        {/* Clickable obsidian crystal garden terrace */}
        <mesh
          position={[0, -0.3, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            plantAt(e.point.x, e.point.z);
          }}
        >
          <cylinderGeometry args={[4.8, 5.2, 0.6, 36]} />
          <meshStandardMaterial color="#0f1f33" roughness={0.75} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.55, 4.78, 48]} />
          <meshStandardMaterial color="#67e8f9" emissive="#06b6d4" emissiveIntensity={1.2} />
        </mesh>

        {seeds.map((item) => (
          <GrowingCrystal
            key={item.id}
            item={item}
            glowIntensity={glowIntensity}
            reducedMotion={sdk.reducedMotion}
          />
        ))}

        <Sparkles
          count={sdk.quality === 'low' ? 30 : 75}
          scale={[10, 5, 10]}
          position={[0, 2.2, 0]}
          size={2.2}
          speed={sdk.reducedMotion ? 0 : 0.35}
          color="#a5f3fc"
        />

        <OrbitControls makeDefault enableDamping maxPolarAngle={Math.PI * 0.48} minDistance={4} maxDistance={16} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
