import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { DISTRICT_BY_ID, DISTRICTS, type DistrictId } from './districts';
import { SkyAndAurora } from './components/SkyAndAurora';
import { TerrainAndMountains } from './components/TerrainAndMountains';
import {
  CandyCane,
  GiantChristmasTree,
  GiftBox,
  LampPost,
  MarketStall,
  Snowman,
  WoodenHouse,
} from './components/FestiveProps';
import { InstancedPineForest } from './components/InstancedPineForest';
import { usePageVisibility } from '../hooks/usePageVisibility';
import { SantaWorkshop } from './components/SantaWorkshop';
import { FlyingSanta } from './components/FlyingSanta';
import { Snowfall } from './components/Snowfall';
import { LumiCharacter } from './components/LumiCharacter';
import { MagicalPortals } from './components/MagicalPortals';
import type { VirtualInput } from './types';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { GraphicsQuality } from '../sdk/types';

export type CameraMode = 'explore' | 'tour' | 'district';

const TOUR_STOPS = DISTRICTS.filter((d) => d.id !== 'overview');

function CameraRig({
  cameraMode,
  activeDistrict,
  introActive,
  reducedMotion,
  lumiPosRef,
  cameraYawRef,
  cameraPitchRef,
  onIntroComplete,
  onTourDistrictChange,
}: {
  cameraMode: CameraMode;
  activeDistrict: DistrictId;
  introActive: boolean;
  reducedMotion: boolean;
  lumiPosRef: MutableRefObject<THREE.Vector3>;
  cameraYawRef: MutableRefObject<number>;
  cameraPitchRef: MutableRefObject<number>;
  onIntroComplete: () => void;
  onTourDistrictChange: (id: DistrictId) => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const introProgress = useRef(0);
  const tourTime = useRef(0);
  const lastTourIdx = useRef(-1);
  const userInteracting = useRef(false);

  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (introActive) {
      introProgress.current = 0;
    }
  }, [introActive]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);

    if (introActive) {
      if (reducedMotion) {
        onIntroComplete();
        return;
      }
      introProgress.current += step * 0.145;
      const p = Math.min(introProgress.current, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      camera.position.set(
        THREE.MathUtils.lerp(-18, 16, eased),
        THREE.MathUtils.lerp(17, 10.5, eased),
        THREE.MathUtils.lerp(-4, 18, eased),
      );
      const ly = THREE.MathUtils.lerp(7.2, 2.0, eased);
      const lz = THREE.MathUtils.lerp(-12, 1.0, eased);
      camera.lookAt(0, ly, lz);

      if (p >= 1) {
        onIntroComplete();
      }
      return;
    }

    // Automatic cinematic tour looping across all 6 districts
    if (cameraMode === 'tour') {
      tourTime.current += reducedMotion ? 0 : step * 0.16;
      const total = TOUR_STOPS.length;
      const stopFloat = tourTime.current % total;
      const idx = Math.floor(stopFloat);
      const nextIdx = (idx + 1) % total;
      const localT = stopFloat - idx;
      const smooth = localT * localT * (3 - 2 * localT);

      const a = TOUR_STOPS[idx];
      const b = TOUR_STOPS[nextIdx];

      if (idx !== lastTourIdx.current) {
        lastTourIdx.current = idx;
        onTourDistrictChange(a.id);
      }

      desiredPos.set(
        THREE.MathUtils.lerp(a.cameraPosition[0], b.cameraPosition[0], smooth),
        THREE.MathUtils.lerp(a.cameraPosition[1], b.cameraPosition[1], smooth),
        THREE.MathUtils.lerp(a.cameraPosition[2], b.cameraPosition[2], smooth),
      );
      desiredLook.set(
        THREE.MathUtils.lerp(a.cameraTarget[0], b.cameraTarget[0], smooth),
        THREE.MathUtils.lerp(a.cameraTarget[1], b.cameraTarget[1], smooth),
        THREE.MathUtils.lerp(a.cameraTarget[2], b.cameraTarget[2], smooth),
      );

      camera.position.lerp(desiredPos, 1 - Math.exp(-step * 2.5));
      camera.lookAt(desiredLook);
      return;
    }

    // Smooth third-person follow camera behind Lumi
    if (cameraMode === 'explore') {
      const lp = lumiPosRef.current;
      const yaw = cameraYawRef.current;
      const pitch = cameraPitchRef.current;
      const dist = 7.4;

      const horizontal = Math.cos(pitch) * dist;
      desiredPos.set(
        lp.x + Math.sin(yaw) * horizontal,
        Math.max(1.4, lp.y + 1.9 + Math.sin(pitch) * dist),
        lp.z + Math.cos(yaw) * horizontal,
      );
      desiredLook.set(lp.x, lp.y + 1.25, lp.z);

      const alpha = reducedMotion ? 1 : 1 - Math.exp(-step * 6.5);
      camera.position.lerp(desiredPos, alpha);
      camera.lookAt(desiredLook);
      return;
    }

    // District Orbit mode
    if (userInteracting.current) return;
    const district = DISTRICT_BY_ID[activeDistrict];
    desiredPos.set(...district.cameraPosition);
    desiredLook.set(...district.cameraTarget);

    const alpha = reducedMotion ? 1 : 1 - Math.exp(-step * 2.6);
    camera.position.lerp(desiredPos, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredLook, alpha);
      controlsRef.current.update();
    }
  });

  if (cameraMode !== 'district' || introActive) {
    return null;
  }

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      minDistance={5.5}
      maxDistance={40}
      maxPolarAngle={Math.PI * 0.475}
      minPolarAngle={0.18}
      onStart={() => {
        userInteracting.current = true;
      }}
      onEnd={() => {
        userInteracting.current = false;
      }}
    />
  );
}

function VillageScene({
  quality,
  reducedMotion,
  cameraMode,
  activeDistrict,
  introActive,
  lumiPosRef,
  lumiYawRef,
  cameraYawRef,
  cameraPitchRef,
  virtualInputRef,
  emoteRequest,
  nearestPortal,
  selectedPortal,
  onIntroComplete,
  onTourDistrictChange,
  onNearestPortalChange,
  onSelectPortal,
  onInteractKey,
  onToggleMapKey,
}: {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  cameraMode: CameraMode;
  activeDistrict: DistrictId;
  introActive: boolean;
  lumiPosRef: MutableRefObject<THREE.Vector3>;
  lumiYawRef: MutableRefObject<number>;
  cameraYawRef: MutableRefObject<number>;
  cameraPitchRef: MutableRefObject<number>;
  virtualInputRef: MutableRefObject<VirtualInput>;
  emoteRequest: { type: 'wave' | 'celebrate'; seq: number } | null;
  nearestPortal: string | null;
  selectedPortal: string | null;
  onIntroComplete: () => void;
  onTourDistrictChange: (id: DistrictId) => void;
  onNearestPortalChange: (slug: string | null) => void;
  onSelectPortal: (slug: string) => void;
  onInteractKey: () => void;
  onToggleMapKey: () => void;
}) {
  const shadowsEnabled = quality !== 'low';
  const shadowSize = quality === 'high' ? 2048 : 1024;

  return (
    <>
      <color attach="background" args={['#05111c']} />
      <fog attach="fog" args={['#081b2c', 28, 72]} />

      <ambientLight intensity={0.44} color="#dbeafe" />
      <hemisphereLight args={['#a5f3fc', '#1e293b', 0.68]} />
      <directionalLight
        position={[14, 24, 12]}
        intensity={1.35}
        color="#e0f2fe"
        castShadow={shadowsEnabled}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={2}
        shadow-camera-far={65}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-12, 10, -14]} intensity={0.55} color="#fde68a" />

      <SkyAndAurora quality={quality} reducedMotion={reducedMotion} />
      <TerrainAndMountains reducedMotion={reducedMotion} />

      <GiantChristmasTree reducedMotion={reducedMotion} />
      <GiftBox position={[1.8, 0, 1.5]} size={[0.75, 0.6, 0.75]} color="#dc2626" ribbon="#fcd34d" rotation={0.3} />
      <GiftBox position={[-1.7, 0, 1.6]} size={[0.68, 0.72, 0.68]} color="#16a34a" ribbon="#f8fafc" rotation={-0.4} />
      <GiftBox position={[1.6, 0, -1.7]} size={[0.8, 0.55, 0.6]} color="#2563eb" ribbon="#fbbf24" rotation={0.9} />
      <GiftBox position={[-1.9, 0, -1.5]} size={[0.62, 0.5, 0.62]} color="#d946ef" ribbon="#fde047" rotation={-0.2} />
      <GiftBox position={[0.4, 0, 2.3]} size={[0.55, 0.45, 0.55]} color="#f59e0b" ribbon="#dc2626" rotation={0.5} />

      <LampPost position={[4.6, 0, 2.8]} />
      <LampPost position={[-4.6, 0, 2.8]} />
      <LampPost position={[4.6, 0, -2.8]} />
      <LampPost position={[-4.6, 0, -2.8]} />

      <WoodenHouse position={[-4.2, 0, -6.2]} rotation={0.32} wallColor="#7c4a2d" roofColor="#b91c1c" />
      <WoodenHouse position={[4.6, 0, -5.8]} rotation={-0.38} wallColor="#8c5a3c" roofColor="#15803d" scale={1.08} />
      <WoodenHouse position={[-5.2, 0, 7.2]} rotation={2.4} wallColor="#78350f" roofColor="#991b1b" scale={0.96} />
      <WoodenHouse position={[-1.4, 0, 8.8]} rotation={3.0} wallColor="#6b4423" roofColor="#1e3a8a" scale={0.92} />

      <SantaWorkshop position={[-9.8, 0, 1.2]} rotation={0.55} reducedMotion={reducedMotion} />
      <MarketStall position={[-6.8, 0, 4.2]} rotation={0.85} awningColor="#dc2626" />
      <MarketStall position={[-9.2, 0, 5.8]} rotation={0.35} awningColor="#15803d" />
      <MarketStall position={[-11.8, 0, 4.6]} rotation={-0.2} awningColor="#d97706" />

      <CandyCane position={[6.8, 0, 1.0]} rotation={0.3} scale={1.15} />
      <CandyCane position={[7.4, 0, 3.6]} rotation={-0.5} scale={1.1} />
      <CandyCane position={[11.8, 0, 0.2]} rotation={2.4} scale={1.25} />
      <Snowman position={[8.6, 0, 2.2]} rotation={-0.6} scale={1.08} />
      <Snowman position={[9.8, 0, 1.0]} rotation={-0.2} scale={0.85} />
      <GiftBox position={[8.4, 0, 4.2]} size={[0.72, 0.6, 0.72]} color="#ef4444" ribbon="#fef08a" rotation={0.2} />
      <GiftBox position={[9.2, 0, 4.6]} size={[0.55, 0.48, 0.55]} color="#38bdf8" ribbon="#ffffff" rotation={-0.4} />
      <WoodenHouse position={[11.4, 0, -2.1]} rotation={-1.15} wallColor="#854d0e" roofColor="#0f766e" scale={0.88} />

      <Snowman position={[-9.2, 0, -6.2]} rotation={0.5} scale={0.96} />
      <Snowman position={[-11.2, 0, -4.8]} rotation={0.9} scale={0.78} />
      <InstancedPineForest castShadow={shadowsEnabled} />

      <MagicalPortals
        nearestSlug={nearestPortal}
        selectedSlug={selectedPortal}
        reducedMotion={reducedMotion}
        onSelectPortal={onSelectPortal}
      />

      <LumiCharacter
        enabled={!introActive && cameraMode === 'explore'}
        reducedMotion={reducedMotion}
        cameraYawRef={cameraYawRef}
        lumiPosRef={lumiPosRef}
        lumiYawRef={lumiYawRef}
        virtualInputRef={virtualInputRef}
        emoteRequest={emoteRequest}
        onNearestPortalChange={onNearestPortalChange}
        onInteractKey={onInteractKey}
        onToggleMapKey={onToggleMapKey}
      />

      <FlyingSanta reducedMotion={reducedMotion} />
      <Snowfall quality={quality} reducedMotion={reducedMotion} />

      <CameraRig
        cameraMode={cameraMode}
        activeDistrict={activeDistrict}
        introActive={introActive}
        reducedMotion={reducedMotion}
        lumiPosRef={lumiPosRef}
        cameraYawRef={cameraYawRef}
        cameraPitchRef={cameraPitchRef}
        onIntroComplete={onIntroComplete}
        onTourDistrictChange={onTourDistrictChange}
      />
    </>
  );
}

export function ChristmasWorld({
  cameraMode,
  activeDistrict,
  introActive,
  lumiPosRef,
  virtualInputRef,
  emoteRequest,
  nearestPortal,
  selectedPortal,
  onIntroComplete,
  onTourDistrictChange,
  onNearestPortalChange,
  onSelectPortal,
  onInteractKey,
  onToggleMapKey,
}: {
  cameraMode: CameraMode;
  activeDistrict: DistrictId;
  introActive: boolean;
  lumiPosRef: MutableRefObject<THREE.Vector3>;
  virtualInputRef: MutableRefObject<VirtualInput>;
  emoteRequest: { type: 'wave' | 'celebrate'; seq: number } | null;
  nearestPortal: string | null;
  selectedPortal: string | null;
  onIntroComplete: () => void;
  onTourDistrictChange: (id: DistrictId) => void;
  onNearestPortalChange: (slug: string | null) => void;
  onSelectPortal: (slug: string) => void;
  onInteractKey: () => void;
  onToggleMapKey: () => void;
}) {
  const { t } = useTranslation();
  const quality = useSettingsStore((s) => s.quality);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const detectedBackend = useSettingsStore((s) => s.detectedBackend);
  const isTabVisible = usePageVisibility();
  const effectiveReducedMotion = reducedMotion || !isTabVisible;
  const [contextLost, setContextLost] = useState(false);

  const lumiYawRef = useRef(0);
  const cameraYawRef = useRef(0.35);
  const cameraPitchRef = useRef(0.28);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const dpr: [number, number] | number =
    quality === 'low' ? 1 : quality === 'medium' ? [1, 1.5] : [1, 2];

  if (detectedBackend === 'none' || contextLost) {
    return (
      <div className="aurora-fallback relative flex h-full w-full items-center justify-center overflow-hidden bg-[#061118] px-6 text-center">
        <div className="glass-panel max-w-md rounded-3xl p-8">
          <h2 className="font-display text-2xl font-semibold text-white">
            {t('errors.contextLostTitle')}
          </h2>
          <p className="mt-2 text-sm text-slate-300">{t('errors.contextLostBody')}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setContextLost(false)}
              className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950"
            >
              {t('errors.retry')}
            </button>
            <Link
              to="/settings"
              className="rounded-full border border-white/20 px-5 py-2 text-sm text-white"
            >
              {t('nav.settings')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full touch-none bg-[#05111c]"
      onPointerDown={(e) => {
        if (cameraMode !== 'explore' || introActive) return;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active || cameraMode !== 'explore') return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        cameraYawRef.current -= dx * 0.0065;
        cameraPitchRef.current = THREE.MathUtils.clamp(
          cameraPitchRef.current + dy * 0.0045,
          0.08,
          0.78,
        );
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
    >
      <Canvas
        shadows={quality !== 'low'}
        dpr={dpr}
        camera={{ position: [18, 12.5, 22], fov: 44, near: 0.2, far: 140 }}
        gl={{
          antialias: quality !== 'low',
          powerPreference: quality === 'low' ? 'low-power' : 'default',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => setContextLost(false);
          dom.addEventListener('webglcontextlost', onLost, false);
          dom.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <VillageScene
          quality={quality}
          reducedMotion={effectiveReducedMotion}
          cameraMode={cameraMode}
          activeDistrict={activeDistrict}
          introActive={introActive}
          lumiPosRef={lumiPosRef}
          lumiYawRef={lumiYawRef}
          cameraYawRef={cameraYawRef}
          cameraPitchRef={cameraPitchRef}
          virtualInputRef={virtualInputRef}
          emoteRequest={emoteRequest}
          nearestPortal={nearestPortal}
          selectedPortal={selectedPortal}
          onIntroComplete={onIntroComplete}
          onTourDistrictChange={onTourDistrictChange}
          onNearestPortalChange={onNearestPortalChange}
          onSelectPortal={onSelectPortal}
          onInteractKey={onInteractKey}
          onToggleMapKey={onToggleMapKey}
        />
      </Canvas>
    </div>
  );
}
