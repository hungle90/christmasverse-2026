import { beforeEach, describe, expect, it } from 'vitest';
import {
  migrateProgressState,
  PROGRESS_SCHEMA_VERSION,
  useProgressStore,
} from './useProgressStore';
import { computeAchievements } from '../features/collection/achievements';

describe('useProgressStore', () => {
  beforeEach(() => {
    useProgressStore.getState().resetAll();
  });

  it('tracks visits and increments play count', () => {
    const store = useProgressStore.getState();
    store.markVisited('frostlight-village');
    store.markVisited('frostlight-village');

    const progress = useProgressStore.getState().getProgress('frostlight-village');
    expect(progress.visited).toBe(true);
    expect(progress.playCount).toBe(2);
    expect(progress.lastPlayedAt).toBeTruthy();
  });

  it('tracks completion and keeps highest best score', () => {
    const store = useProgressStore.getState();
    store.markCompleted('sleigh-rush', 150);
    store.updateBestScore('sleigh-rush', 120);
    store.updateBestScore('sleigh-rush', 300);

    const progress = useProgressStore.getState().getProgress('sleigh-rush');
    expect(progress.completed).toBe(true);
    expect(progress.bestScore).toBe(300);
  });

  it('stores custom data and resets single experience', () => {
    const store = useProgressStore.getState();
    store.setCustomData('snowflake-studio', 'symmetry', 6);
    expect(
      useProgressStore.getState().getProgress('snowflake-studio').data.symmetry,
    ).toBe(6);

    store.resetExperience('snowflake-studio');
    expect(
      useProgressStore.getState().getProgress('snowflake-studio').visited,
    ).toBe(false);
    expect(
      useProgressStore.getState().getProgress('snowflake-studio').data,
    ).toEqual({});
  });

  it('migrates v1 storage to v2 with profile and placedOrnaments', () => {
    const migrated = migrateProgressState({ records: { 'sleigh-rush': { visited: true, completed: true, bestScore: 50, playCount: 1, lastPlayedAt: null, data: {} } } }, 1);
    expect(migrated.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(migrated.profile?.displayName).toBeTruthy();
    expect(migrated.placedOrnaments).toEqual([]);
  });

  it('updates profile, hangs ornaments, and unlocks achievement badges', () => {
    const store = useProgressStore.getState();
    store.updateProfile({ displayName: 'Lumi Fan', avatar: '⛄' });
    store.markCompleted('frostlight-village', 100);
    store.placeOrnament({ slug: 'frostlight-village', x: 50, y: 45, color: '#67e8f9' });

    const next = useProgressStore.getState();
    expect(next.profile.displayName).toBe('Lumi Fan');
    expect(next.placedOrnaments).toHaveLength(1);
    const badges = computeAchievements(next.records);
    expect(badges.find((b) => b.id === 'first-spark')?.unlocked).toBe(true);
  });
});
