import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExperienceProgress } from '../sdk/types';

export const PROGRESS_STORAGE_KEY = 'christmasverse_2026_progress';
export const PROGRESS_SCHEMA_VERSION = 2;

export interface PlayerProfile {
  displayName: string;
  avatar: string;
}

export interface PlacedOrnament {
  slug: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  color: string;
}

export const DEFAULT_AVATARS = ['🧣', '🦌', '⛄', '🎅', '🎄', '⭐', '🧝', '🐧'] as const;

export function createEmptyProgress(): ExperienceProgress {
  return {
    visited: false,
    completed: false,
    bestScore: null,
    playCount: 0,
    lastPlayedAt: null,
    data: {},
  };
}

export interface ProgressState {
  schemaVersion: number;
  profile: PlayerProfile;
  records: Record<string, ExperienceProgress>;
  placedOrnaments: PlacedOrnament[];
  getProgress: (slug: string) => ExperienceProgress;
  updateProfile: (patch: Partial<PlayerProfile>) => void;
  markVisited: (slug: string) => void;
  markCompleted: (slug: string, score?: number) => void;
  updateBestScore: (slug: string, score: number) => void;
  setCustomData: (slug: string, key: string, value: unknown) => void;
  placeOrnament: (ornament: PlacedOrnament) => void;
  removeOrnament: (slug: string) => void;
  clearOrnaments: () => void;
  resetExperience: (slug: string) => void;
  resetAll: () => void;
}

export function migrateProgressState(
  persisted: unknown,
  fromVersion: number,
): Partial<ProgressState> {
  if (!persisted || typeof persisted !== 'object') {
    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      profile: { displayName: 'Winter Explorer', avatar: '🧣' },
      records: {},
      placedOrnaments: [],
    };
  }
  const data = persisted as Partial<ProgressState>;
  // v0/v1 -> v2 adds profile, placedOrnaments, and schemaVersion
  if (fromVersion < 2) {
    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      profile: data.profile ?? { displayName: 'Winter Explorer', avatar: '🧣' },
      records: data.records ?? {},
      placedOrnaments: Array.isArray(data.placedOrnaments) ? data.placedOrnaments : [],
    };
  }
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    profile: data.profile ?? { displayName: 'Winter Explorer', avatar: '🧣' },
    records: data.records ?? {},
    placedOrnaments: Array.isArray(data.placedOrnaments) ? data.placedOrnaments : [],
  };
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      profile: {
        displayName: 'Winter Explorer',
        avatar: '🧣',
      },
      records: {},
      placedOrnaments: [],
      getProgress: (slug) => get().records[slug] ?? createEmptyProgress(),
      updateProfile: (patch) =>
        set((state) => ({
          profile: {
            displayName:
              typeof patch.displayName === 'string'
                ? patch.displayName.replace(/[<>]/g, '').slice(0, 32)
                : state.profile.displayName,
            avatar: patch.avatar ?? state.profile.avatar,
          },
        })),
      markVisited: (slug) =>
        set((state) => {
          const prev = state.records[slug] ?? createEmptyProgress();
          return {
            records: {
              ...state.records,
              [slug]: {
                ...prev,
                visited: true,
                playCount: prev.playCount + 1,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          };
        }),
      markCompleted: (slug, score) =>
        set((state) => {
          const prev = state.records[slug] ?? createEmptyProgress();
          const nextBest =
            typeof score === 'number'
              ? prev.bestScore === null
                ? score
                : Math.max(prev.bestScore, score)
              : prev.bestScore;
          return {
            records: {
              ...state.records,
              [slug]: {
                ...prev,
                visited: true,
                completed: true,
                bestScore: nextBest,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          };
        }),
      updateBestScore: (slug, score) =>
        set((state) => {
          const prev = state.records[slug] ?? createEmptyProgress();
          const nextBest = prev.bestScore === null ? score : Math.max(prev.bestScore, score);
          return {
            records: {
              ...state.records,
              [slug]: {
                ...prev,
                visited: true,
                bestScore: nextBest,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          };
        }),
      setCustomData: (slug, key, value) =>
        set((state) => {
          const prev = state.records[slug] ?? createEmptyProgress();
          return {
            records: {
              ...state.records,
              [slug]: {
                ...prev,
                data: {
                  ...prev.data,
                  [key]: value,
                },
              },
            },
          };
        }),
      placeOrnament: (ornament) =>
        set((state) => ({
          placedOrnaments: [
            ...state.placedOrnaments.filter((o) => o.slug !== ornament.slug),
            ornament,
          ],
        })),
      removeOrnament: (slug) =>
        set((state) => ({
          placedOrnaments: state.placedOrnaments.filter((o) => o.slug !== slug),
        })),
      clearOrnaments: () => set({ placedOrnaments: [] }),
      resetExperience: (slug) =>
        set((state) => {
          const next = { ...state.records };
          delete next[slug];
          return {
            records: next,
            placedOrnaments: state.placedOrnaments.filter((o) => o.slug !== slug),
          };
        }),
      resetAll: () =>
        set({
          records: {},
          placedOrnaments: [],
        }),
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: PROGRESS_SCHEMA_VERSION,
      migrate: migrateProgressState,
    },
  ),
);
