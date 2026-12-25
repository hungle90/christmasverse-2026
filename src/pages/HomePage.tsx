import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import {
  Calendar,
  Compass,
  Hand,
  Map as MapIcon,
  PartyPopper,
  Play,
  Sparkles,
  UserRound,
  Video,
} from 'lucide-react';
import { ExperienceErrorBoundary } from '../components/ErrorBoundary';
import { ChristmasWorld, type CameraMode } from '../world/ChristmasWorld';
import { IntroOverlay } from '../world/IntroOverlay';
import { DISTRICT_BY_ID, DISTRICTS, type DistrictId } from '../world/districts';
import { resolveCharacterCollisions } from '../world/portals';
import { MobileControls } from '../components/MobileControls';
import { PortalPreviewCard } from '../components/PortalPreviewCard';
import { WorldMapModal } from '../components/WorldMapModal';
import { AdventCalendarModal } from '../components/AdventCalendarModal';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { VirtualInput } from '../world/types';
import type { GraphicsQuality } from '../sdk/types';

const QUALITY_LEVELS: GraphicsQuality[] = ['low', 'medium', 'high'];

export function HomePage() {
  const { t } = useTranslation();
  const quality = useSettingsStore((s) => s.quality);
  const setQuality = useSettingsStore((s) => s.setQuality);
  const detectedBackend = useSettingsStore((s) => s.detectedBackend);

  const [cameraMode, setCameraMode] = useState<CameraMode>('explore');
  const [activeDistrict, setActiveDistrict] = useState<DistrictId>('overview');
  const [introActive, setIntroActive] = useState(true);
  const [mapOpen, setMapOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [nearestPortal, setNearestPortal] = useState<string | null>(null);
  const [selectedPortal, setSelectedPortal] = useState<string | null>(null);
  const [emoteRequest, setEmoteRequest] = useState<{
    type: 'wave' | 'celebrate';
    seq: number;
  } | null>(null);

  const lumiPosRef = useRef(new THREE.Vector3(0, 0, 5.2));
  const virtualInputRef = useRef<VirtualInput>({
    moveX: 0,
    moveY: 0,
    run: false,
    jumpRequested: false,
  });

  const triggerEmote = useCallback((type: 'wave' | 'celebrate') => {
    setEmoteRequest((prev) => ({ type, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleInteract = useCallback(() => {
    if (nearestPortal) {
      setSelectedPortal(nearestPortal);
    } else {
      triggerEmote('wave');
    }
  }, [nearestPortal, triggerEmote]);

  const handleTeleportLumi = useCallback((x: number, z: number) => {
    const resolved = resolveCharacterCollisions(x, z);
    lumiPosRef.current.set(resolved.x, 0, resolved.z);
    setCameraMode('explore');
  }, []);

  const handleSelectDistrict = useCallback((id: DistrictId) => {
    setActiveDistrict(id);
    setCameraMode('district');
  }, []);

  const district = DISTRICT_BY_ID[activeDistrict];

  return (
    <div className="relative flex flex-col">
      <section className="relative h-[calc(100vh-4rem)] min-h-[560px] w-full overflow-hidden">
        <ExperienceErrorBoundary resetKey="main-world">
          <ChristmasWorld
            cameraMode={cameraMode}
            activeDistrict={activeDistrict}
            introActive={introActive}
            lumiPosRef={lumiPosRef}
            virtualInputRef={virtualInputRef}
            emoteRequest={emoteRequest}
            nearestPortal={nearestPortal}
            selectedPortal={selectedPortal}
            onIntroComplete={() => setIntroActive(false)}
            onTourDistrictChange={setActiveDistrict}
            onNearestPortalChange={setNearestPortal}
            onSelectPortal={setSelectedPortal}
            onInteractKey={handleInteract}
            onToggleMapKey={() => setMapOpen((prev) => !prev)}
          />
        </ExperienceErrorBoundary>

        <IntroOverlay visible={introActive} onSkip={() => setIntroActive(false)} />

        {!introActive && !mapOpen && !calendarOpen && (
          <>
            {/* Top-left mode & district info */}
            <div className="pointer-events-auto absolute left-3 top-3 z-20 flex max-w-xs flex-col gap-2 sm:left-5 sm:top-5 sm:max-w-sm">
              <div className="glass-panel inline-flex w-fit items-center gap-1 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setCameraMode('explore')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    cameraMode === 'explore'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <UserRound className="h-3.5 w-3.5" />
                  Lumi
                </button>
                <button
                  type="button"
                  onClick={() => setCameraMode('tour')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    cameraMode === 'tour'
                      ? 'bg-teal-400 text-slate-950'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  {t('world.tour')}
                </button>
              </div>

              <div className="glass-panel hidden rounded-2xl p-3.5 shadow-xl sm:block">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-200">
                  <Compass className="h-3.5 w-3.5" style={{ color: district.accentColor }} />
                  <span>{t(`world.districts.${district.id}.name`)}</span>
                  <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-teal-200">
                    {detectedBackend.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200/90">
                  {cameraMode === 'explore'
                    ? t('world.controls.desktopHint')
                    : t(`world.districts.${district.id}.description`)}
                </p>
                {cameraMode === 'explore' && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerEmote('wave')}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-amber-100 hover:bg-white/15"
                    >
                      <Hand className="h-3 w-3" />
                      {t('world.controls.wave')}
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerEmote('celebrate')}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-white/15"
                    >
                      <PartyPopper className="h-3 w-3" />
                      {t('world.controls.celebrate')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Top-right tools */}
            <div className="pointer-events-auto absolute right-3 top-3 z-20 flex flex-col items-end gap-2 sm:right-5 sm:top-5">
              <div className="glass-panel hidden items-center gap-1 rounded-full p-1 sm:flex">
                {QUALITY_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setQuality(level)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition ${
                      quality === level
                        ? 'bg-teal-400 text-slate-950'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {t(`settings.quality.${level}`)}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
                >
                  <MapIcon className="h-3.5 w-3.5 text-teal-300" />
                  {t('world.map.button')}
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-amber-300"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {t('world.calendar.button')}
                </button>
                <button
                  type="button"
                  onClick={() => setIntroActive(true)}
                  className="glass-panel hidden items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-white/15 sm:inline-flex"
                  title={t('world.replayIntro')}
                >
                  <Play className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Proximity Interact Prompt */}
            {nearestPortal && !selectedPortal && cameraMode === 'explore' && (
              <div className="pointer-events-auto fixed bottom-44 left-1/2 z-30 -translate-x-1/2 lg:bottom-24">
                <button
                  type="button"
                  onClick={() => setSelectedPortal(nearestPortal)}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-slate-950/85 px-5 py-2 text-sm font-semibold text-amber-200 shadow-2xl backdrop-blur-md transition hover:bg-amber-400 hover:text-slate-950"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    [E] {t(`experiences.${nearestPortal}.title`)}
                  </span>
                </button>
              </div>
            )}

            {/* Mobile Virtual Controls */}
            {cameraMode === 'explore' && (
              <MobileControls
                virtualInputRef={virtualInputRef}
                hasNearbyPortal={Boolean(nearestPortal)}
                onInteract={handleInteract}
                onWave={() => triggerEmote('wave')}
              />
            )}

            {/* Bottom District Pills */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3 sm:bottom-5">
              <div className="pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-white/12 bg-[#05111c]/75 p-1.5 backdrop-blur-xl">
                {DISTRICTS.map((item) => {
                  const isActive = cameraMode !== 'explore' && activeDistrict === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectDistrict(item.id)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {t(`world.districts.${item.id}.name`)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Portal Preview Card */}
            <PortalPreviewCard
              slug={selectedPortal}
              onClose={() => setSelectedPortal(null)}
            />
          </>
        )}

        <WorldMapModal
          open={mapOpen}
          lumiPosRef={lumiPosRef}
          onClose={() => setMapOpen(false)}
          onSelectDistrict={handleSelectDistrict}
          onSelectPortal={(slug) => setSelectedPortal(slug)}
          onTeleportLumi={handleTeleportLumi}
        />

        <AdventCalendarModal open={calendarOpen} onClose={() => setCalendarOpen(false)} />
      </section>
    </div>
  );
}
