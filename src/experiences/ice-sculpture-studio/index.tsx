import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

type IceShapeType = 'box' | 'octahedron' | 'pyramid' | 'cylinder' | 'torus' | 'icosahedron';
type IceMaterialType = 'crystal' | 'frosted' | 'glacial' | 'prism';

interface IceBlock {
  id: string;
  type: IceShapeType;
  position: [number, number, number];
  scale: number;
  rotY: number;
  rotX: number;
  material: IceMaterialType;
}

const ICE_MATERIALS: Record<
  IceMaterialType,
  { color: string; roughness: number; metalness: number; opacity: number; emissive: string }
> = {
  crystal: { color: '#bae6fd', roughness: 0.08, metalness: 0.25, opacity: 0.72, emissive: '#0284c7' },
  frosted: { color: '#e0f2fe', roughness: 0.55, metalness: 0.05, opacity: 0.88, emissive: '#38bdf8' },
  glacial: { color: '#22d3ee', roughness: 0.16, metalness: 0.35, opacity: 0.78, emissive: '#0891b2' },
  prism: { color: '#c4b5fd', roughness: 0.12, metalness: 0.45, opacity: 0.76, emissive: '#7c3aed' },
};

const INITIAL_BLOCKS: IceBlock[] = [
  { id: 'i1', type: 'box', position: [0, 0.7, 0], scale: 1.2, rotY: 0.4, rotX: 0, material: 'glacial' },
  { id: 'i2', type: 'octahedron', position: [0, 2.0, 0], scale: 0.9, rotY: 0.8, rotX: 0.2, material: 'crystal' },
  { id: 'i3', type: 'torus', position: [0, 2.0, 0], scale: 1.15, rotY: 0, rotX: 1.1, material: 'prism' },
];

function IceMesh({
  block,
  selected,
  onSelect,
}: {
  block: IceBlock;
  selected: boolean;
  onSelect: () => void;
}) {
  const mat = ICE_MATERIALS[block.material];
  return (
    <mesh
      position={block.position}
      rotation={[block.rotX, block.rotY, 0]}
      scale={block.scale}
      castShadow
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {block.type === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {block.type === 'octahedron' && <octahedronGeometry args={[0.75, 0]} />}
      {block.type === 'pyramid' && <coneGeometry args={[0.72, 1.2, 4]} />}
      {block.type === 'cylinder' && <cylinderGeometry args={[0.45, 0.45, 1.2, 14]} />}
      {block.type === 'torus' && <torusGeometry args={[0.72, 0.14, 10, 28]} />}
      {block.type === 'icosahedron' && <icosahedronGeometry args={[0.68, 0]} />}

      <meshStandardMaterial
        color={mat.color}
        roughness={mat.roughness}
        metalness={mat.metalness}
        transparent
        opacity={mat.opacity}
        emissive={selected ? '#fef08a' : mat.emissive}
        emissiveIntensity={selected ? 0.55 : 0.18}
      />
    </mesh>
  );
}

export default function IceSculptureStudio({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLDivElement>(null);

  const saved = sdk?.progress.data?.blocks as IceBlock[] | undefined;
  const [blocks, setBlocks] = useState<IceBlock[]>(
    Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_BLOCKS,
  );
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_BLOCKS[1].id);
  const [newShape, setNewShape] = useState<IceShapeType>('octahedron');
  const [material, setMaterial] = useState<IceMaterialType>('crystal');

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const selected = blocks.find((b) => b.id === selectedId) ?? null;

  const addShape = () => {
    const id = `ice-${Date.now()}`;
    const y = 0.8 + blocks.length * 0.42;
    const next: IceBlock = {
      id,
      type: newShape,
      position: [(Math.random() - 0.5) * 0.8, Math.min(4.2, y), (Math.random() - 0.5) * 0.8],
      scale: 0.85,
      rotY: 0,
      rotX: 0,
      material,
    };
    setBlocks((prev) => [...prev, next]);
    setSelectedId(id);
    sdk.playChime(880, 0.16);
  };

  const updateSelected = (patch: Partial<IceBlock>) => {
    if (!selectedId) return;
    setBlocks((prev) => prev.map((b) => (b.id === selectedId ? { ...b, ...patch } : b)));
  };

  const handleSave = () => {
    sdk.setCustomData('blocks', blocks);
    sdk.markCompleted(blocks.length * 20);
  };

  const handleReset = () => {
    setBlocks(INITIAL_BLOCKS);
    setSelectedId(INITIAL_BLOCKS[1].id);
  };

  const shapeTypes: IceShapeType[] = ['box', 'octahedron', 'pyramid', 'cylinder', 'torus', 'icosahedron'];
  const matTypes: IceMaterialType[] = ['crystal', 'frosted', 'glacial', 'prism'];

  return (
    <CreativeStudioFrame
      day={17}
      title={t(`experiences.${slug}.title`)}
      accentColor="#7dd3fc"
      canvasContainerRef={canvasRef}
      exportFilename="christmasverse-ice-sculpture.png"
      onSave={handleSave}
      onReset={handleReset}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">{t('studio.ice.hint')}</p>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.ice.shapes')}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {shapeTypes.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setNewShape(st)}
                  className={`rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
                    newShape === st
                      ? 'bg-sky-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.ice.types.${st}`)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={addShape}
              className="mt-2 w-full rounded-xl bg-sky-400 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
            >
              + {t('studio.ice.addShape')}
            </button>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('studio.ice.material')}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {matTypes.map((mt) => (
                <button
                  key={mt}
                  type="button"
                  onClick={() => {
                    setMaterial(mt);
                    if (selected) updateSelected({ material: mt });
                  }}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    (selected?.material ?? material) === mt
                      ? 'bg-white text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`studio.ice.materials.${mt}`)}
                </button>
              ))}
            </div>
          </div>

          {selected && (
            <div className="space-y-3 border-t border-white/10 pt-3">
              <label className="block">
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>{t('studio.ice.scale')}</span>
                  <span className="font-mono text-sky-200">{selected.scale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={2.2}
                  step={0.05}
                  value={selected.scale}
                  onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>{t('studio.ice.height')}</span>
                  <span className="font-mono text-sky-200">{selected.position[1].toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={4.5}
                  step={0.05}
                  value={selected.position[1]}
                  onChange={(e) =>
                    updateSelected({
                      position: [selected.position[0], Number(e.target.value), selected.position[2]],
                    })
                  }
                  className="w-full accent-sky-400"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>{t('studio.ice.rotate')} Y</span>
                  <span className="font-mono text-sky-200">{Math.round((selected.rotY * 180) / Math.PI)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.PI * 2}
                  step={0.05}
                  value={selected.rotY}
                  onChange={(e) => updateSelected({ rotY: Number(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setBlocks((prev) => prev.filter((b) => b.id !== selected.id));
                  setSelectedId(null);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-300/30 bg-rose-400/10 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t('studio.ice.deleteSelected')}
              </button>
            </div>
          )}
        </div>
      }
    >
      <Canvas
        shadows={sdk.quality !== 'low'}
        dpr={sdk.quality === 'high' ? [1, 2] : 1}
        camera={{ position: [5.5, 3.8, 6.5], fov: 42 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#0c1e30']} />
        <ambientLight intensity={0.55} color="#e0f2fe" />
        <hemisphereLight args={['#f0f9ff', '#0c4a6e', 0.8]} />
        <directionalLight position={[6, 10, 8]} intensity={1.4} color="#e0f2fe" castShadow />
        <directionalLight position={[-6, 4, -6]} intensity={0.7} color="#c4b5fd" />

        {/* Pedestal */}
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <cylinderGeometry args={[2.5, 2.8, 0.5, 36]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.4} />
        </mesh>

        {blocks.map((block) => (
          <IceMesh
            key={block.id}
            block={block}
            selected={block.id === selectedId}
            onSelect={() => setSelectedId(block.id)}
          />
        ))}

        <OrbitControls makeDefault enableDamping target={[0, 1.5, 0]} minDistance={3.2} maxDistance={13} />
      </Canvas>
    </CreativeStudioFrame>
  );
}
