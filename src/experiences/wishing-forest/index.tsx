import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type WishType = 'wish' | 'gratitude' | 'resolution';

interface SkyLantern {
  id: string;
  text: string;
  type: WishType;
  color: string;
  x: number;
  z: number;
  baseY: number;
  phase: number;
}

const INITIAL_LANTERNS: SkyLantern[] = [
  { id: 'l1', text: 'Peace & Joy 2027', type: 'wish', color: '#fde047', x: -1.8, z: -0.5, baseY: 2.2, phase: 0.4 },
  { id: 'l2', text: 'Grateful for family', type: 'gratitude', color: '#fb923c', x: 1.6, z: -1.2, baseY: 2.9, phase: 1.8 },
];

function FloatingLantern({ item, reducedMotion }: { item: SkyLantern; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return;
    ref.current.position.y = item.baseY + Math.sin(clock.elapsedTime * 0.9 + item.phase) * 0.35;
  });

  return (
    <group ref={ref} position={[item.x, item.baseY, item.z]}>
      <mesh>
        <cylinderGeometry args={[0.26, 0.2, 0.56, 12]} />
        <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={1.9} transparent opacity={0.9} />
      </mesh>
      <pointLight color={item.color} intensity={2.4} distance={4.5} />
    </group>
  );
}

export default function WishingForest({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const saved = sdk?.progress.data?.lanterns as SkyLantern[] | undefined;
  const [lanterns, setLanterns] = useState<SkyLantern[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_LANTERNS,
  );
  const [text, setText] = useState('');
  const [wishType, setWishType] = useState<WishType>('wish');
  const [color, setColor] = useState('#fde047');

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const releaseLantern = () => {
    const clean = text.trim();
    if (!clean) return;
    const next: SkyLantern = {
      id: `wf-${Date.now()}`,
      text: clean,
      type: wishType,
      color,
      x: (Math.random() - 0.5) * 6,
      z: (Math.random() - 0.5) * 4 - 0.8,
      baseY: 1.5 + Math.random() * 2.8,
      phase: Math.random() * 6,
    };
    setLanterns((prev) => [next, ...prev].slice(0, 18));
    setText('');
    sdk.playChime(659.25, 0.25);
  };

  return (
    <CreativeStudioFrame
      day={21}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fde047"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-wishing-forest.png"
      onSave={() => {
        sdk.setCustomData('lanterns', lanterns);
        sdk.markCompleted(lanterns.length * 25);
      }}
      onReset={() => setLanterns(INITIAL_LANTERNS)}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">{t('final.wishing.hint')}</p>

          <div className="grid grid-cols-3 gap-1.5">
            {(['wish', 'gratitude', 'resolution'] as WishType[]).map((wt) => (
              <button
                key={wt}
                type="button"
                onClick={() => setWishType(wt)}
                className={`rounded-xl px-2 py-1.5 text-[11px] font-semibold ${
                  wishType === wt ? 'bg-amber-400 text-slate-950' : 'border border-white/10 bg-white/5 text-slate-200'
                }`}
              >
                {t(`final.wishing.types.${wt}`)}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') releaseLantern();
            }}
            maxLength={60}
            placeholder={t('final.wishing.placeholder')}
            className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-xs text-white focus:border-amber-300 focus:outline-none"
          />

          <div className="flex gap-2">
            {['#fde047', '#fb923c', '#f472b6', '#38bdf8', '#34d399', '#a78bfa'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-white/25'}`}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={releaseLantern}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
          >
            <Send className="h-3.5 w-3.5" />
            {t('final.wishing.release')}
          </button>

          <ul className="max-h-40 space-y-1.5 overflow-y-auto pt-2">
            {lanterns.map((l) => (
              <li key={l.id} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-amber-100">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} />
                {l.text}
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <Canvas dpr={1} camera={{ position: [0, 3.2, 8.5], fov: 46 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <color attach="background" args={['#050f1d']} />
        <fog attach="fog" args={['#050f1d', 10, 26]} />
        <ambientLight intensity={0.3} />

        {/* Forest floor & silhouettes */}
        <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[12, 32]} />
          <meshStandardMaterial color="#0b1f2e" roughness={0.95} />
        </mesh>
        {[-5.5, -3.6, 3.8, 5.6].map((x, idx) => (
          <mesh key={idx} position={[x, 1.3, -3.2]}>
            <coneGeometry args={[1.1, 3.6, 7]} />
            <meshStandardMaterial color="#062c22" flatShading />
          </mesh>
        ))}

        {lanterns.map((l) => (
          <FloatingLantern key={l.id} item={l} reducedMotion={sdk.reducedMotion} />
        ))}

        <Sparkles count={80} scale={[12, 7, 8]} position={[0, 3, -1]} size={2.2} color="#fef08a" />
        <OrbitControls makeDefault enableDamping target={[0, 2.2, -0.5]} minDistance={4.5} maxDistance={14} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
