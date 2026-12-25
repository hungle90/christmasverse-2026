import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GraphicsQuality,
  RendererBackend,
  RendererPreference,
  SupportedLanguage,
} from '../sdk/types';

function detectInitialLanguage(): SupportedLanguage {
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('vi')) {
    return 'vi';
  }
  return 'en';
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface SettingsState {
  language: SupportedLanguage;
  rendererPreference: RendererPreference;
  detectedBackend: RendererBackend;
  fallbackReason: string | null;
  quality: GraphicsQuality;
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
  setLanguage: (language: SupportedLanguage) => void;
  setRendererPreference: (preference: RendererPreference) => void;
  setDetectedRenderer: (backend: RendererBackend, fallbackReason: string | null) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  resetSettings: () => void;
}

export const SETTINGS_STORAGE_KEY = 'christmasverse_2026_settings';

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: detectInitialLanguage(),
      rendererPreference: 'auto',
      detectedBackend: 'webgl',
      fallbackReason: null,
      quality: 'high',
      muted: false,
      volume: 0.6,
      reducedMotion: detectReducedMotion(),
      setLanguage: (language) => set({ language }),
      setRendererPreference: (rendererPreference) => set({ rendererPreference }),
      setDetectedRenderer: (detectedBackend, fallbackReason) =>
        set({ detectedBackend, fallbackReason }),
      setQuality: (quality) => set({ quality }),
      setMuted: (muted) => set({ muted }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      resetSettings: () =>
        set({
          language: detectInitialLanguage(),
          rendererPreference: 'auto',
          quality: 'high',
          muted: false,
          volume: 0.6,
          reducedMotion: detectReducedMotion(),
        }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      partialize: (state) => ({
        language: state.language,
        rendererPreference: state.rendererPreference,
        quality: state.quality,
        muted: state.muted,
        volume: state.volume,
        reducedMotion: state.reducedMotion,
      }),
    },
  ),
);
