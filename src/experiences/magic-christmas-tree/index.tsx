import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type DecorType = 'ornament' | 'star' | 'ribbon' | 'light' | 'candycane' | 'gift';

interface TreeDecor {
  id: string;
  type: DecorType;
  position: [number, number, number];
  color: string;
}

const TREE_PALETTES = [
  { id: 'pine', color: '#0f5c43' },
  { id: 'frost', color: '#1e6091' },
  { id: 'snow', color: '#e2e8f0' },
  { id: 'emerald', color: '#065f46' },
];

const DECOR_COLORS = ['#ef4444', '#fcd34d', '#38bdf8', '#f472b6', '#34d399', '#a78bfa', '#ffffff'];

const INITIAL_DECOR: TreeDecor[] = [
  { id: 't1', type: 'ornament', position: [1.1, 2.0, 0.8], color: '#ef4444' },
  { id: 't2', type: 'ornament', position: [-0.95, 2.4, 0.9], color: '#fcd34d' },
  { id: 't3', type: 'light', position: [0.3, 3.2, 1.05], color: '#fef08a' },
  { id: 't4', type: 'gift', position: [1.45, 0.3, 1.15], color: '#ef4444' },
  { id: 't5', type: 'gift', position: [-1.45, 0.3, 0.95], color: '#38bdf8' },
];

function SpinningStar({ color, reducedMotion }: { color: string; reducedMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.9;
  });
  return (
    <mesh ref={ref} position={[0, 5.45, 0]}>
      <octahedronGeometry args={[0.42, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6} metalness={0.65} roughness={0.18} />
    </mesh>
  );
}

function DecorMesh({ item }: { item: TreeDecor }) {
  const { type, position, color } = item;
  return (
    <group position={position}>
      {type === 'ornament' && (
        <mesh castShadow>
          <sphereGeometry args={[0.16, 14, 14]} />
          <meshStandardMaterial color={color} metalness={0.65} roughness={0.2} emissive={color} emissiveIntensity={0.25} />
        </mesh>
      )}
      {type === 'light' && (
        <mesh>
          <sphereGeometry args={[0.095, 10, 10]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.2} />
        </mesh>
      )}
      {type === 'star' && (
        <mesh>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} metalness={0.5} />
        </mesh>
      )}
      {type === 'ribbon' && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.045, 8, 16]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
        </mesh>
      )}
      {type === 'candycane' && (
        <group>
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 0.42, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0.08, 0.2, 0]}>
            <torusGeometry args={[0.08, 0.04, 6, 10, Math.PI]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
        </group>
      )}
      {type === 'gift' && (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.56, 0.62]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.65, 0.58, 0.14]} />
            <meshStandardMaterial color="#fcd34d" metalness={0.45} roughness={0.25} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function MagicChristmasTree({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const savedData = sdk?.progress.data as
    | { decors?: TreeDecor[]; treeColor?: string; starColor?: string; wishes?: string[] }
    | undefined;

  const [decors, setDecors] = useState<TreeDecor[]>(
    Array.isArray(savedData?.decors) ? savedData.decors : INITIAL_DECOR,
  );
  const [treeColor, setTreeColor] = useState(savedData?.treeColor ?? TREE_PALETTES[0].color);
  const [starColor, setStarColor] = useState(savedData?.starColor ?? '#fcd34d');
  const [decorType, setDecorType] = useState<DecorType>('ornament');
  const [decorColor, setDecorColor] = useState(DECOR_COLORS[0]);
  const [wishText, setWishText] = useState('');
  const [wishes, setWishes] = useState<string[]>(
    Array.isArray(savedData?.wishes) ? savedData.wishes : [],
  );

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const addOnTree = (point: THREE.Vector3) => {
    const pos: [number, number, number] =
      decorType === 'gift'
        ? [point.x * 1.15, 0.28, point.z * 1.15]
        : [point.x, Math.max(1.2, point.y), point.z];

    const item: TreeDecor = {
      id: `td-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: decorType,
      position: pos,
      color: decorColor,
    };
    setDecors((prev) => [...prev, item]);
    sdk.playChime(659.25 + Math.random() * 160, 0.16);
  };

  const addWish = () => {
    const trimmed = wishText.trim();
    if (!trimmed) return;
    setWishes((prev) => [trimmed, ...prev].slice(0, 5));
    setWishText('');
    sdk.playChime(783.99, 0.22);
  };

  const handleSave = () => {
    sdk.setCustomData('decors', decors);
    sdk.setCustomData('treeColor', treeColor);
    sdk.setCustomData('starColor', starColor);
    sdk.setCustomData('wishes', wishes);
    sdk.markCompleted(decors.length * 10 + wishes.length * 25);
  };

  const handleReset = () => {
    setDecors(INITIAL_DECOR);
    setTreeColor(TREE_PALETTES[0].color);
    setStarColor('#fcd34d');
    setWishes([]);
  };

  const types: DecorType[] = ['ornament', 'star', 'ribbon', 'light', 'candycane', 'gift'];

  return (
    <CreativeStudioFrame
      day={5}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fcd34d"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-magic-tree.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">{t('studio.tree.hint')}</p>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.tree.treeColor')}
            </p>
            <div className="flex gap-2">
              {TREE_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTreeColor(p.color)}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    treeColor === p.color ? 'scale-110 border-white' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: p.color }}
                  aria-label={p.id}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.tree.decorations')}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {types.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setDecorType(tp)}
                  className={`rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
                    decorType === tp
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.tree.types.${tp}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.tree.accentColor')}
            </p>
            <div className="flex flex-wrap gap-2">
              {DECOR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setDecorColor(c);
                    if (decorType === 'star') setStarColor(c);
                  }}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    decorColor === c ? 'scale-110 border-white' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          {/* Wishes */}
          <div className="border-t border-white/10 pt-3">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
              {t('studio.tree.wishes')}
            </p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addWish();
                }}
                maxLength={60}
                placeholder={t('studio.tree.wishPlaceholder')}
                className="flex-1 rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-amber-300/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={addWish}
                aria-label="Add wish"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {wishes.length > 0 && (
              <ul className="mt-2 space-y-1">
                {wishes.map((w, i) => (
                  <li
                    key={`${w}-${i}`}
                    className="rounded-lg bg-amber-300/10 px-2.5 py-1 text-xs text-amber-100"
                  >
                    ✨ {w}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDecors((prev) => prev.slice(0, -1))}
            disabled={decors.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t('studio.undo')} ({decors.length})
          </button>
        </div>
      }
    >
      <Canvas
        shadows={sdk.quality !== 'low'}
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [5.8, 3.8, 7.6], fov: 42 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#081b1a']} />
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#fef3c7', '#064e3b', 0.65]} />
        <directionalLight position={[6, 10, 6]} intensity={1.1} color="#fff7ed" castShadow />
        <pointLight position={[0, 5.4, 0.8]} color={starColor} intensity={5} distance={10} />

        {/* Gold plinth floor */}
        <mesh
          position={[0, -0.05, 0]}
          receiveShadow
          onClick={(e) => {
            if (decorType !== 'gift') return;
            e.stopPropagation();
            addOnTree(e.point);
          }}
        >
          <cylinderGeometry args={[3.4, 3.7, 0.14, 36]} />
          <meshStandardMaterial color="#1f2937" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Trunk */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.44, 1.3, 10]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.9} />
        </mesh>

        {/* Tree tiers (clickable to place ornaments/lights/stars) */}
        {[
          { y: 1.75, r: 1.9, h: 1.95 },
          { y: 2.95, r: 1.5, h: 1.75 },
          { y: 4.0, r: 1.08, h: 1.55 },
          { y: 4.82, r: 0.68, h: 1.15 },
        ].map((tier, idx) => (
          <mesh
            key={idx}
            position={[0, tier.y, 0]}
            castShadow
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              addOnTree(e.point);
            }}
          >
            <coneGeometry args={[tier.r, tier.h, 14]} />
            <meshStandardMaterial color={treeColor} roughness={0.78} flatShading />
          </mesh>
        ))}

        <SpinningStar color={starColor} reducedMotion={sdk.reducedMotion} />

        {decors.map((item) => (
          <DecorMesh key={item.id} item={item} />
        ))}

        <Sparkles
          count={sdk.quality === 'low' ? 24 : 60}
          scale={[6, 6.5, 6]}
          position={[0, 3.1, 0]}
          size={2.0}
          speed={sdk.reducedMotion ? 0 : 0.3}
          color="#fcd34d"
        />

        <OrbitControls makeDefault enableDamping target={[0, 2.5, 0]} minDistance={3.8} maxDistance={14} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
