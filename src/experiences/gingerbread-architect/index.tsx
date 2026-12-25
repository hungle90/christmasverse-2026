import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { RotateCw, Undo2 } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type PieceType = 'wall' | 'roof' | 'window' | 'door' | 'candy' | 'candycane';

interface PlacedPiece {
  id: string;
  type: PieceType;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  color: string;
}

const FROSTING_COLORS = ['#f8fafc', '#f472b6', '#34d399', '#ef4444', '#fcd34d', '#38bdf8'];

const INITIAL_PIECES: PlacedPiece[] = [
  { id: 'g1', type: 'wall', x: 0, y: 0.6, z: 0, rotationY: 0, color: '#f8fafc' },
  { id: 'g2', type: 'roof', x: 0, y: 1.75, z: 0, rotationY: 0, color: '#f8fafc' },
  { id: 'g3', type: 'door', x: 0, y: 0.45, z: 1.02, rotationY: 0, color: '#f472b6' },
];

function GingerbreadPiece({ piece }: { piece: PlacedPiece }) {
  const { type, x, y, z, rotationY, color } = piece;

  return (
    <group position={[x, y, z]} rotation={[0, rotationY, 0]}>
      {type === 'wall' && (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.0, 1.2, 2.0]} />
            <meshStandardMaterial color="#a05a2c" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.61, 0]}>
            <boxGeometry args={[2.08, 0.08, 2.08]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
        </group>
      )}
      {type === 'roof' && (
        <group>
          <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
            <coneGeometry args={[1.75, 1.15, 4]} />
            <meshStandardMaterial color="#7f3f1d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.55, 0.92, 4]} />
            <meshStandardMaterial color={color} roughness={0.65} />
          </mesh>
        </group>
      )}
      {type === 'window' && (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.58, 0.12]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[0.42, 0.42]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}
      {type === 'door' && (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.64, 0.92, 0.12]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.04, 0.07]}>
            <planeGeometry args={[0.48, 0.78]} />
            <meshStandardMaterial color="#5c2d12" roughness={0.8} />
          </mesh>
        </group>
      )}
      {type === 'candy' && (
        <mesh castShadow>
          <sphereGeometry args={[0.24, 14, 14]} />
          <meshStandardMaterial color={color} roughness={0.22} metalness={0.2} />
        </mesh>
      )}
      {type === 'candycane' && (
        <group>
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.85, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0.16, 0.82, 0]}>
            <torusGeometry args={[0.16, 0.075, 8, 12, Math.PI]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function GingerbreadArchitect({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const saved = sdk?.progress.data?.pieces as PlacedPiece[] | undefined;
  const [pieces, setPieces] = useState<PlacedPiece[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PIECES,
  );
  const [selectedType, setSelectedType] = useState<PieceType>('candy');
  const [color, setColor] = useState(FROSTING_COLORS[1]);
  const [rotationStep, setRotationStep] = useState(0);
  const [snapToGrid, setSnapToGrid] = useState(true);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const placeAt = (rawX: number, rawZ: number) => {
    const x = snapToGrid ? Math.round(rawX * 2) / 2 : Number(rawX.toFixed(2));
    const z = snapToGrid ? Math.round(rawZ * 2) / 2 : Number(rawZ.toFixed(2));
    const y =
      selectedType === 'wall'
        ? 0.6
        : selectedType === 'roof'
          ? 1.75
          : selectedType === 'door'
            ? 0.46
            : selectedType === 'window'
              ? 0.72
              : selectedType === 'candycane'
                ? 0.02
                : 0.24;

    const next: PlacedPiece = {
      id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: selectedType,
      x,
      y,
      z,
      rotationY: (rotationStep * Math.PI) / 2,
      color,
    };
    setPieces((prev) => [...prev, next]);
    sdk.playChime(440 + Math.random() * 180, 0.14);
  };

  const handleSave = () => {
    sdk.setCustomData('pieces', pieces);
    sdk.markCompleted(pieces.length * 15);
  };

  const handleReset = () => {
    setPieces(INITIAL_PIECES);
    sdk.setCustomData('pieces', INITIAL_PIECES);
  };

  const pieceTypes: PieceType[] = ['wall', 'roof', 'window', 'door', 'candy', 'candycane'];

  return (
    <CreativeStudioFrame
      day={4}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fb923c"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-gingerbread-house.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('studio.gingerbread.hint')}
          </p>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.gingerbread.parts')}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {pieceTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    selectedType === type
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.gingerbread.types.${type}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.gingerbread.frosting')}
            </p>
            <div className="flex flex-wrap gap-2">
              {FROSTING_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? 'scale-110 border-white' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRotationStep((r) => (r + 1) % 4)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <RotateCw className="h-3.5 w-3.5 text-amber-300" />
              {rotationStep * 90}°
            </button>
            <button
              type="button"
              onClick={() => setSnapToGrid((s) => !s)}
              className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                snapToGrid
                  ? 'bg-teal-400 text-slate-950'
                  : 'border border-white/12 bg-white/5 text-slate-200'
              }`}
            >
              {t('studio.gingerbread.snap')}: {snapToGrid ? 'ON' : 'OFF'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPieces((prev) => prev.slice(0, -1))}
            disabled={pieces.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {t('studio.undo')} ({pieces.length})
          </button>
        </div>
      }
    >
      <Canvas
        shadows={sdk.quality !== 'low'}
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [6.2, 4.8, 7.5], fov: 42 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#24140d']} />
        <ambientLight intensity={0.5} color="#ffedd5" />
        <hemisphereLight args={['#fef3c7', '#451a03', 0.7]} />
        <directionalLight position={[7, 12, 6]} intensity={1.25} color="#fff7ed" castShadow />

        {/* Bakery wooden board */}
        <mesh
          position={[0, -0.15, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            placeAt(e.point.x, e.point.z);
          }}
        >
          <boxGeometry args={[10, 0.3, 10]} />
          <meshStandardMaterial color="#f5e6d3" roughness={0.9} />
        </mesh>

        {snapToGrid && (
          <Grid
            position={[0, 0.01, 0]}
            args={[10, 10]}
            cellSize={0.5}
            sectionSize={2}
            cellColor="#d6b48e"
            sectionColor="#a05a2c"
            fadeDistance={16}
          />
        )}

        {pieces.map((piece) => (
          <GingerbreadPiece key={piece.id} piece={piece} />
        ))}

        <OrbitControls makeDefault enableDamping maxPolarAngle={Math.PI * 0.47} minDistance={4} maxDistance={16} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
