import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import * as THREE from 'three';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

const LANTERN_SPOTS: Array<[number, number]> = [
  [-5, 2.5],
  [4.8, 2.2],
  [-4.5, -3.5],
  [5.2, -3.2],
  [-1.5, -6.2],
  [2.2, -6.5],
];

const TREES: Array<[number, number]> = [
  [-7.5, 4], [-7.2, -1], [-6.8, -6], [7.5, 4], [7.2, -1], [6.8, -6],
  [-2.5, -1.5], [2.5, -1.5], [0, 3.2], [-3.8, 5.2], [3.8, 5.2],
];

function ForestGameScene({
  playing,
  collected,
  playerRef,
  keysRef,
  mobileDirRef,
  onCollect,
  onReachShrine,
}: {
  playing: boolean;
  collected: boolean[];
  playerRef: React.MutableRefObject<THREE.Vector3>;
  keysRef: React.MutableRefObject<Set<string>>;
  mobileDirRef: React.MutableRefObject<{ x: number; z: number }>;
  onCollect: (idx: number) => void;
  onReachShrine: () => void;
}) {
  const explorerMeshRef = useRef<THREE.Group>(null);
  const collectedRef = useRef(collected);
  collectedRef.current = collected;

  useFrame(({ camera }, delta) => {
    const step = Math.min(delta, 0.05);
    if (playing) {
      let dx = mobileDirRef.current.x;
      let dz = mobileDirRef.current.z;
      const keys = keysRef.current;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) dz -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) dz += 1;

      const len = Math.hypot(dx, dz);
      if (len > 0.05) {
        const speed = 5.4;
        playerRef.current.x = THREE.MathUtils.clamp(playerRef.current.x + (dx / len) * speed * step, -8.5, 8.5);
        playerRef.current.z = THREE.MathUtils.clamp(playerRef.current.z + (dz / len) * speed * step, -9, 7.5);
      }

      // Check lantern pickup
      LANTERN_SPOTS.forEach(([lx, lz], i) => {
        if (!collectedRef.current[i] && Math.hypot(playerRef.current.x - lx, playerRef.current.z - lz) < 1.05) {
          onCollect(i);
        }
      });

      // Check exit shrine (requires all 6 lanterns)
      const allFound = collectedRef.current.every(Boolean);
      if (allFound && Math.hypot(playerRef.current.x - 0, playerRef.current.z + 8) < 1.5) {
        onReachShrine();
      }
    }

    if (explorerMeshRef.current) {
      explorerMeshRef.current.position.copy(playerRef.current);
    }

    camera.position.lerp(
      new THREE.Vector3(playerRef.current.x * 0.7, 8.5, playerRef.current.z + 8.5),
      1 - Math.exp(-step * 4.5),
    );
    camera.lookAt(playerRef.current.x * 0.6, 0.5, playerRef.current.z - 1.2);
  });

  const allFound = collected.every(Boolean);

  return (
    <>
      <color attach="background" args={['#040f1a']} />
      <fog attach="fog" args={['#061826', 10, 26]} />
      <ambientLight intensity={0.28} color="#cbd5e1" />
      <hemisphereLight args={['#38bdf8', '#0f172a', 0.4]} />

      {/* Snow ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#b6cde0" roughness={0.92} />
      </mesh>

      {/* Pine trees */}
      {TREES.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.16, 0.22, 0.8, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 1.4, 0]} castShadow>
            <coneGeometry args={[1.05, 1.8, 7]} />
            <meshStandardMaterial color="#0f4c3a" flatShading />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <coneGeometry args={[0.68, 1.1, 7]} />
            <meshStandardMaterial color="#e2e8f0" flatShading />
          </mesh>
        </group>
      ))}

      {/* Missing Lanterns */}
      {LANTERN_SPOTS.map(([x, z], i) =>
        collected[i] ? null : (
          <group key={i} position={[x, 0.65, z]}>
            <mesh>
              <octahedronGeometry args={[0.35, 0]} />
              <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={2.8} />
            </mesh>
            <pointLight color="#fbbf24" intensity={4.5} distance={6} />
          </group>
        ),
      )}

      {/* Magical Exit Shrine */}
      <group position={[0, 0, -8]}>
        <mesh position={[0, 1.1, 0]}>
          <torusGeometry args={[1.1, 0.16, 8, 24]} />
          <meshStandardMaterial
            color={allFound ? '#fcd34d' : '#475569'}
            emissive={allFound ? '#f59e0b' : '#000000'}
            emissiveIntensity={allFound ? 2.2 : 0}
          />
        </mesh>
        {allFound && <pointLight position={[0, 1.5, 0.5]} color="#fde047" intensity={8} distance={10} />}
      </group>

      {/* Player explorer with lantern glow */}
      <group ref={explorerMeshRef} position={[0, 0, 5.5]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <capsuleGeometry args={[0.32, 0.55, 8, 10]} />
          <meshStandardMaterial color="#0d9488" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <sphereGeometry args={[0.25, 10, 10]} />
          <meshStandardMaterial color="#ffe4d6" />
        </mesh>
        <pointLight position={[0, 1.4, 0.4]} color="#fde68a" intensity={4.8} distance={7.5} />
      </group>

      <Sparkles count={45} scale={[16, 4, 16]} position={[0, 2, -1]} size={2} color="#fef08a" />
    </>
  );
}

export default function LostLanterns({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [collected, setCollected] = useState<boolean[]>(() => LANTERN_SPOTS.map(() => false));
  const [score, setScore] = useState(0);

  const playerRef = useRef(new THREE.Vector3(0, 0, 5.5));
  const keysRef = useRef<Set<string>>(new Set());
  const mobileDirRef = useRef({ x: 0, z: 0 });

  useEffect(() => {
    sdk?.markVisited();
    const down = (e: KeyboardEvent) => keysRef.current.add(e.code);
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const foundCount = collected.filter(Boolean).length;

  const startGame = () => {
    playerRef.current.set(0, 0, 5.5);
    setCollected(LANTERN_SPOTS.map(() => false));
    setScore(0);
    setPhase('playing');
  };

  const handleCollect = (idx: number) => {
    setCollected((prev) => {
      if (prev[idx]) return prev;
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    setScore((s) => s + 100);
    sdk.playChime(659.25 + idx * 45, 0.22);
  };

  const handleReachShrine = () => {
    const finalScore = score + (difficulty === 'hard' ? 300 : difficulty === 'normal' ? 200 : 100);
    setScore(finalScore);
    setPhase('finished');
    sdk.markCompleted(finalScore);
    sdk.playChime(880, 0.35);
  };

  const setDir = (x: number, z: number) => {
    mobileDirRef.current = { x, z };
  };

  return (
    <ActionGameFrame
      day={7}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fbbf24"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${foundCount}/6`}
      tutorialText={t('action.lanterns.tutorial')}
      resultSummary={t('action.lanterns.summary', { count: foundCount })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <Canvas shadows dpr={1} camera={{ position: [0, 8.5, 14], fov: 46 }}>
        <ForestGameScene
          playing={phase === 'playing'}
          collected={collected}
          playerRef={playerRef}
          keysRef={keysRef}
          mobileDirRef={mobileDirRef}
          onCollect={handleCollect}
          onReachShrine={handleReachShrine}
        />
      </Canvas>

      {/* Mobile Directional Pad */}
      {phase === 'playing' && (
        <div className="pointer-events-auto absolute bottom-5 left-5 z-20 grid grid-cols-3 gap-1.5 lg:hidden">
          <div />
          <button
            type="button"
            onPointerDown={() => setDir(0, -1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerCancel={() => setDir(0, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/75 text-white ring-1 ring-white/20"
            aria-label="Up"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => setDir(-1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerCancel={() => setDir(0, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/75 text-white ring-1 ring-white/20"
            aria-label="Left"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDir(0, 1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerCancel={() => setDir(0, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/75 text-white ring-1 ring-white/20"
            aria-label="Down"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDir(1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerCancel={() => setDir(0, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/75 text-white ring-1 ring-white/20"
            aria-label="Right"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </ActionGameFrame>
  );
}
