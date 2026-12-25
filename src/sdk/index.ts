import { useCallback, useMemo } from 'react';
import { getExperienceBySlug } from '../experiences/registry';
import { playTone } from './audio';
import { createEmptyProgress, useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { GameSDKContext } from './types';

export function useGameSDK(slug: string): GameSDKContext | null {
  const manifest = useMemo(() => getExperienceBySlug(slug), [slug]);
  const progress = useProgressStore((state) => state.records[slug]) ?? createEmptyProgress();
  const markVisitedStore = useProgressStore((state) => state.markVisited);
  const markCompletedStore = useProgressStore((state) => state.markCompleted);
  const updateBestScoreStore = useProgressStore((state) => state.updateBestScore);
  const setCustomDataStore = useProgressStore((state) => state.setCustomData);
  const resetExperienceStore = useProgressStore((state) => state.resetExperience);

  const language = useSettingsStore((state) => state.language);
  const quality = useSettingsStore((state) => state.quality);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const muted = useSettingsStore((state) => state.muted);
  const volume = useSettingsStore((state) => state.volume);
  const rendererBackend = useSettingsStore((state) => state.detectedBackend);

  const markVisited = useCallback(() => markVisitedStore(slug), [markVisitedStore, slug]);
  const markCompleted = useCallback(
    (score?: number) => markCompletedStore(slug, score),
    [markCompletedStore, slug],
  );
  const updateBestScore = useCallback(
    (score: number) => updateBestScoreStore(slug, score),
    [updateBestScoreStore, slug],
  );
  const setCustomData = useCallback(
    (key: string, value: unknown) => setCustomDataStore(slug, key, value),
    [setCustomDataStore, slug],
  );
  const resetProgress = useCallback(() => resetExperienceStore(slug), [resetExperienceStore, slug]);
  const playChime = useCallback(
    (frequency?: number, duration?: number) => playTone(frequency, duration, volume, muted),
    [volume, muted],
  );

  if (!manifest) return null;

  return {
    manifest,
    progress,
    language,
    quality,
    reducedMotion,
    muted,
    volume,
    rendererBackend,
    markVisited,
    markCompleted,
    updateBestScore,
    setCustomData,
    resetProgress,
    playChime,
  };
}

export * from './types';
export * from './renderer';
export * from './audio';
