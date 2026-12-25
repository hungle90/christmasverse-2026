import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Undo2, Waves } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type MiniPropType = 'house' | 'tree' | 'train' | 'snowman' | 'mountain';

interface GlobeProp {
  id: string;
  type: MiniPropType;
  x: number;
  z: number;
  color: string;
}

const INITIAL_PROPS: GlobeProp[] = [
  { id: 'sw1', type: 'mountain', x: 0, z: -1.1, color: '#64748b' },
  { id: 'sw2', type: 'house', x: -0.75, z: 0.25, color: '#dc2626' },
  { id: 'sw3', type: 'tree', x: 0.85, z: 0.15, color: '#15803d' },
  { id: 'sw4', type: 'snowman', x: 0.15, z: 0.85, color: '#ffffff' },
];

function GlobeSnow({
  intensity,
  shakeRef,
  reducedMotion,
}: {
  intensity: number;
  shakeRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const count = Math.round(140 + intensity * 380);
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19384.2943;
      const r = 2.05 * Math.cbrt(s1 - Math.floor(s1));
      const theta = (s2 - Math.floor(s2)) * Math.PI * 2;
      const phi = Math.acos(2 * (s3 - Math.floor(s3)) - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 0.1;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const step = Math.min(delta, 0.05);
    const boost = 1 + shakeRef.current * 4.5;

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      arr[idx + 1] -= (0.45 + intensity * 0.55) * step;
      if (shakeRef.current > 0.05) {
        arr[idx] += Math.sin(clock.elapsedTime * 9 + i) * step * boost * 0.3;
        arr[idx + 1] += Math.cos(clock.elapsedTime * 7 + i) * step * shakeRef.current * 2.2;
      }
      if (arr[idx + 1] < -0.1) {
        arr[idx + 1] = 2.0 + ((i % 7) * 0.08);
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial color="#f8fafc" size={0.07} transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

function MiniProp({ prop }: { prop: GlobeProp }) {
  return (
    <group position={[prop.x, 0, prop.z]}>
      {prop.type === 'house' && (
        <group>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.52, 0.48, 0.48]} />
            <meshStandardMaterial color="#8c5a3c" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.45, 0.34, 4]} />
            <meshStandardMaterial color={prop.color} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.24, 0.25]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2} />
          </mesh>
        </group>
      )}
      {prop.type === 'tree' && (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.24, 6]} />
            <meshStandardMaterial color="#5c3a21" />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <coneGeometry args={[0.28, 0.56, 8]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.64, 0]}>
            <coneGeometry args={[0.18, 0.32, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.88} />
          </mesh>
        </group>
      )}
      {prop.type === 'train' && (
        <group>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.68, 0.22, 0.28]} />
            <meshStandardMaterial color="#dc2626" roughness={0.5} />
          </mesh>
          <mesh position={[-0.22, 0.36, 0]}>
            <boxGeometry args={[0.22, 0.22, 0.24]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.4} />
          </mesh>
          <mesh position={[0.22, 0.34, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.2, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}
      {prop.type === 'snowman' && (
        <group>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.38, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.025, 0.1, 6]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
        </group>
      )}
      {prop.type === 'mountain' && (
        <group>
          <mesh position={[0, 0.52, 0]}>
            <coneGeometry args={[0.68, 1.04, 7]} />
            <meshStandardMaterial color="#475569" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <coneGeometry args={[0.32, 0.52, 7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.85} flatShading />
          </mesh>
        </group>
      )}
    </group>
  );
}

function GlobeRig({
  propsList,
  snowIntensity,
  shakeRef,
  reducedMotion,
  onPlace,
}: {
  propsList: GlobeProp[];
  snowIntensity: number;
  shakeRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onPlace: (x: number, z: number) => void;
}) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05);
    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - step * 0.85);
    }
    if (rigRef.current && !reducedMotion) {
      const s = shakeRef.current;
      rigRef.current.rotation.z = Math.sin(clock.elapsedTime * 26) * s * 0.16;
      rigRef.current.position.x = Math.sin(clock.elapsedTime * 22) * s * 0.12;
    }
  });

  return (
    <group ref={rigRef}>
      {/* Walnut & brass stand */}
      <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.95, 2.35, 0.85, 36]} />
        <meshStandardMaterial color="#5c3419" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <torusGeometry args={[1.96, 0.08, 10, 40]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Snowy floor inside globe */}
      <mesh
        position={[0, -0.04, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onPlace(e.point.x, e.point.z);
        }}
      >
        <cylinderGeometry args={[2.1, 2.1, 0.1, 36]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>

      {propsList.map((p) => (
        <MiniProp key={p.id} prop={p} />
      ))}

      <GlobeSnow intensity={snowIntensity} shakeRef={shakeRef} reducedMotion={reducedMotion} />

      {/* Glass sphere dome */}
      <mesh position={[0, 0.72, 0]}>
        <sphereGeometry args={[2.35, 36, 28]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.2}
          roughness={0.08}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function PocketSnowWorld({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);
  const shakeRef = useRef(0);

  const saved = sdk?.progress.data?.propsList as GlobeProp[] | undefined;
  const [propsList, setPropsList] = useState<GlobeProp[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PROPS,
  );
  const [selectedType, setSelectedType] = useState<MiniPropType>('house');
  const [snowIntensity, setSnowIntensity] = useState(0.55);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const placeAt = (x: number, z: number) => {
    if (Math.hypot(x, z) > 1.75) return;
    const next: GlobeProp = {
      id: `sw-${Date.now()}`,
      type: selectedType,
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      color: selectedType === 'house' ? '#dc2626' : '#15803d',
    };
    setPropsList((prev) => [...prev.slice(-19), next]);
    sdk.playChime(587.33 + Math.random() * 140, 0.16);
  };

  const triggerShake = () => {
    shakeRef.current = 1.0;
    sdk.playChime(740, 0.25);
  };

  const handleSave = () => {
    sdk.setCustomData('propsList', propsList);
    sdk.markCompleted(propsList.length * 15);
  };

  const handleReset = () => {
    setPropsList(INITIAL_PROPS);
    setSnowIntensity(0.55);
  };

  const types: MiniPropType[] = ['house', 'tree', 'train', 'snowman', 'mountain'];

  return (
    <CreativeStudioFrame
      day={18}
      title={t(`experiences.${slug}.title`)}
      accentColor="#a78bfa"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-pocket-snow-world.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('studio.snowglobe.hint')}
          </p>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.snowglobe.miniatures')}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {types.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setSelectedType(tp)}
                  className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    selectedType === tp
                      ? 'bg-violet-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.snowglobe.types.${tp}`)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={triggerShake}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-semibold text-slate-950 shadow transition hover:bg-amber-300"
          >
            <Waves className="h-4 w-4" />
            {t('studio.snowglobe.shake')}
          </button>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('studio.snowglobe.intensity')}</span>
              <span className="font-mono text-violet-200">{Math.round(snowIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={snowIntensity}
              onChange={(e) => setSnowIntensity(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
          </label>

          <button
            type="button"
            onClick={() => setPropsList((prev) => prev.slice(0, -1))}
            disabled={propsList.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {t('studio.undo')} ({propsList.length})
          </button>
        </div>
      }
    >
      <Canvas
        shadows={sdk.quality !== 'low'}
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [0, 2.8, 6.8], fov: 40 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#131126']} />
        <ambientLight intensity={0.55} />
        <hemisphereLight args={['#e0e7ff', '#312e81', 0.7]} />
        <directionalLight position={[5, 8, 6]} intensity={1.3} color="#fef3c7" castShadow />

        <GlobeRig
          propsList={propsList}
          snowIntensity={snowIntensity}
          shakeRef={shakeRef}
          reducedMotion={sdk.reducedMotion}
          onPlace={placeAt}
        />

        <OrbitControls makeDefault enableDamping target={[0, 0.5, 0]} minDistance={4.2} maxDistance={11} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
