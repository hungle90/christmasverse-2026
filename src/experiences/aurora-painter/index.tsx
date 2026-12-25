import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Undo2 } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

interface AuroraRibbon {
  id: string;
  points: Array<[number, number, number]>;
  color: string;
  width: number;
  glow: number;
}

const AURORA_COLORS = ['#34d399', '#22d3ee', '#818cf8', '#f472b6', '#fbbf24', '#4ade80'];

const INITIAL_RIBBONS: AuroraRibbon[] = [
  {
    id: 'a1',
    color: '#34d399',
    width: 1.5,
    glow: 1.6,
    points: [
      [-6.5, 1.8, -4],
      [-3.2, 2.8, -4],
      [0.4, 2.1, -4],
      [3.8, 3.2, -4],
      [6.8, 2.2, -4],
    ],
  },
];

function RibbonMesh({
  ribbon,
  reducedMotion,
}: {
  ribbon: AuroraRibbon;
  reducedMotion: boolean;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const geometry = useMemo(() => {
    if (ribbon.points.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(
      ribbon.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    );
    return new THREE.TubeGeometry(curve, 36, ribbon.width * 0.28, 6, false);
  }, [ribbon.points, ribbon.width]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }) => {
    if (reducedMotion || !matRef.current) return;
    matRef.current.opacity = Math.min(
      0.92,
      0.42 + Math.sin(clock.elapsedTime * 1.4 + ribbon.width) * 0.14 + ribbon.glow * 0.14,
    );
  });

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} scale={[1, 2.2, 0.35]}>
      <meshBasicMaterial
        ref={matRef}
        color={ribbon.color}
        transparent
        opacity={Math.min(0.85, 0.35 + ribbon.glow * 0.22)}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function AuroraPainter({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const saved = sdk?.progress.data?.ribbons as AuroraRibbon[] | undefined;
  const [ribbons, setRibbons] = useState<AuroraRibbon[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_RIBBONS,
  );
  const [color, setColor] = useState(AURORA_COLORS[0]);
  const [width, setWidth] = useState(1.4);
  const [glow, setGlow] = useState(1.5);
  const [activeStroke, setActiveStroke] = useState<AuroraRibbon | null>(null);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const startStroke = (pt: THREE.Vector3) => {
    setActiveStroke({
      id: `ar-${Date.now()}`,
      color,
      width,
      glow,
      points: [[pt.x, pt.y, -4]],
    });
  };

  const extendStroke = (pt: THREE.Vector3) => {
    setActiveStroke((prev) => {
      if (!prev) return null;
      const last = prev.points[prev.points.length - 1];
      if (Math.hypot(pt.x - last[0], pt.y - last[1]) < 0.25) return prev;
      return {
        ...prev,
        points: [...prev.points, [pt.x, pt.y, -4]],
      };
    });
  };

  const endStroke = () => {
    setActiveStroke((prev) => {
      if (prev && prev.points.length >= 2) {
        setRibbons((list) => [...list.slice(-14), prev]);
        sdk.playChime(587.33 + Math.random() * 240, 0.22);
      }
      return null;
    });
  };

  const handleSave = () => {
    sdk.setCustomData('ribbons', ribbons);
    sdk.markCompleted(ribbons.length * 20);
  };

  const handleReset = () => {
    setRibbons(INITIAL_RIBBONS);
    setActiveStroke(null);
  };

  return (
    <CreativeStudioFrame
      day={9}
      title={t(`experiences.${slug}.title`)}
      accentColor="#34d399"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-aurora-painter.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-5 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('studio.aurora.hint')}
          </p>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.aurora.color')}
            </p>
            <div className="flex flex-wrap gap-2">
              {AURORA_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    color === c ? 'scale-110 border-white' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('studio.aurora.width')}</span>
              <span className="font-mono text-emerald-200">{width.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={3.0}
              step={0.1}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('studio.aurora.glow')}</span>
              <span className="font-mono text-emerald-200">{Math.round(glow * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.4}
              step={0.1}
              value={glow}
              onChange={(e) => setGlow(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>

          <button
            type="button"
            onClick={() => setRibbons((prev) => prev.slice(0, -1))}
            disabled={ribbons.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {t('studio.undo')} ({ribbons.length})
          </button>
        </div>
      }
    >
      <Canvas
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [0, 0.8, 10], fov: 48 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        onPointerUp={endStroke}
        onPointerLeave={endStroke}
      >
        <color attach="background" args={['#040c18']} />
        <Stars radius={45} depth={20} count={1400} factor={3.2} saturation={0.2} fade speed={sdk.reducedMotion ? 0 : 0.4} />

        {/* Interactive invisible sky painting plane */}
        <mesh
          position={[0, 1.5, -4]}
          onPointerDown={(e) => {
            e.stopPropagation();
            startStroke(e.point);
          }}
          onPointerMove={(e) => {
            if (!activeStroke) return;
            e.stopPropagation();
            extendStroke(e.point);
          }}
          onPointerUp={endStroke}
        >
          <planeGeometry args={[26, 12]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {ribbons.map((r) => (
          <RibbonMesh key={r.id} ribbon={r} reducedMotion={sdk.reducedMotion} />
        ))}
        {activeStroke && <RibbonMesh ribbon={activeStroke} reducedMotion={sdk.reducedMotion} />}

        {/* Silhouette mountain & lake horizon */}
        <mesh position={[-5, -2.9, -2]}>
          <coneGeometry args={[4.5, 3.2, 6]} />
          <meshBasicMaterial color="#071525" />
        </mesh>
        <mesh position={[4.5, -3.1, -2.5]}>
          <coneGeometry args={[5.2, 3.6, 6]} />
          <meshBasicMaterial color="#091a2e" />
        </mesh>
        <mesh position={[0, -4.2, -1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[34, 14]} />
          <meshBasicMaterial color="#04101e" />
        </mesh>
      </Canvas>
    </CreativeStudioFrame>
  );
}
