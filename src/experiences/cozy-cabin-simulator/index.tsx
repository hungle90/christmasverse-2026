import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type TimeOfDay = 'twilight' | 'night' | 'dawn';

const SKY_COLORS: Record<TimeOfDay, string> = {
  twilight: '#1b2c48',
  night: '#060f1f',
  dawn: '#4c2c3d',
};

function FireplaceFlame({
  color,
  intensity,
  reducedMotion,
}: {
  color: string;
  intensity: number;
  reducedMotion: boolean;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (reducedMotion || !flameRef.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 8.5) * 0.14;
    flameRef.current.scale.set(1, s, 1);
  });

  return (
    <group position={[0, 0.55, -2.5]}>
      {/* Stone hearth */}
      <mesh position={[0, 0.55, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.9, 0.85]} />
        <meshStandardMaterial color="#475569" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.15, 0.25]}>
        <boxGeometry args={[1.25, 0.9, 0.2]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Flame */}
      <mesh ref={flameRef} position={[0, 0.12, 0.28]}>
        <coneGeometry args={[0.38, 0.78, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6} />
      </mesh>
      <pointLight position={[0, 0.55, 1.1]} color={color} intensity={intensity * 7} distance={10} />
    </group>
  );
}

export default function CozyCabinSimulator({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('night');
  const [fireColor, setFireColor] = useState('#fb923c');
  const [fireIntensity, setFireIntensity] = useState(0.85);
  const [fairyLights, setFairyLights] = useState(true);
  const [snowfall, setSnowfall] = useState(true);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  return (
    <CreativeStudioFrame
      day={20}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fb923c"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-cozy-cabin.png"
      onSave={() => {
        sdk.setCustomData('timeOfDay', timeOfDay);
        sdk.setCustomData('fireColor', fireColor);
        sdk.setCustomData('fireIntensity', fireIntensity);
        sdk.markCompleted(100);
      }}
      onReset={() => {
        setTimeOfDay('night');
        setFireColor('#fb923c');
        setFireIntensity(0.85);
        setFairyLights(true);
        setSnowfall(true);
      }}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('final.cabin.hint')}
          </p>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('final.cabin.timeOfDay')}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['twilight', 'night', 'dawn'] as TimeOfDay[]).map((tod) => (
                <button
                  key={tod}
                  type="button"
                  onClick={() => setTimeOfDay(tod)}
                  className={`rounded-xl px-2 py-2 text-xs font-semibold capitalize ${
                    timeOfDay === tod ? 'bg-amber-400 text-slate-950' : 'border border-white/10 bg-white/5 text-slate-200'
                  }`}
                >
                  {t(`final.cabin.times.${tod}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('final.cabin.fireColor')}
            </p>
            <div className="flex gap-2">
              {['#fb923c', '#f87171', '#fbbf24', '#38bdf8', '#a78bfa'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFireColor(c)}
                  className={`h-7 w-7 rounded-full border-2 ${fireColor === c ? 'border-white scale-110' : 'border-white/25'}`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('final.cabin.warmth')}</span>
              <span className="font-mono text-amber-200">{Math.round(fireIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.4}
              step={0.05}
              value={fireIntensity}
              onChange={(e) => setFireIntensity(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFairyLights((v) => !v)}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                fairyLights ? 'bg-amber-400 text-slate-950' : 'border border-white/12 bg-white/5 text-slate-200'
              }`}
            >
              {t('final.cabin.lights')}
            </button>
            <button
              type="button"
              onClick={() => setSnowfall((v) => !v)}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                snowfall ? 'bg-sky-400 text-slate-950' : 'border border-white/12 bg-white/5 text-slate-200'
              }`}
            >
              {t('final.cabin.snow')}
            </button>
          </div>
        </div>
      }
    >
      <Canvas shadows dpr={1} camera={{ position: [0, 2.5, 5.4], fov: 46 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <color attach="background" args={[SKY_COLORS[timeOfDay]]} />
        <ambientLight intensity={0.35} color="#fde68a" />

        {/* Wooden floor */}
        <mesh position={[0, 0, 0]} receiveShadow>
          <boxGeometry args={[7, 0.2, 6]} />
          <meshStandardMaterial color="#5c3419" roughness={0.85} />
        </mesh>

        {/* Back cabin wall & glowing winter window */}
        <mesh position={[0, 1.8, -2.9]} receiveShadow>
          <boxGeometry args={[7, 3.6, 0.25]} />
          <meshStandardMaterial color="#78350f" roughness={0.88} />
        </mesh>
        <mesh position={[-2.2, 1.9, -2.74]}>
          <planeGeometry args={[1.6, 1.5]} />
          <meshBasicMaterial color={SKY_COLORS[timeOfDay]} />
        </mesh>

        {/* Cozy cabin Christmas tree */}
        <group position={[2.2, 0.1, -1.6]}>
          <mesh position={[0, 0.9, 0]}>
            <coneGeometry args={[0.85, 1.8, 10]} />
            <meshStandardMaterial color="#14532d" flatShading />
          </mesh>
          <mesh position={[0, 1.9, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={2.5} />
          </mesh>
        </group>

        <FireplaceFlame color={fireColor} intensity={fireIntensity} reducedMotion={sdk.reducedMotion} />

        {fairyLights && (
          <Sparkles count={40} scale={[6, 1, 2]} position={[0, 2.9, -2.2]} size={2.8} color="#fde047" />
        )}
        {snowfall && (
          <Sparkles count={55} scale={[1.6, 1.5, 0.2]} position={[-2.2, 1.9, -2.6]} size={2.0} color="#f8fafc" />
        )}

        <OrbitControls makeDefault enableDamping target={[0, 1.3, -1.5]} minDistance={3.2} maxDistance={8.5} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
