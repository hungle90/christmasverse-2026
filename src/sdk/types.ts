export type SupportedLanguage = 'en' | 'vi';

export type ExperienceCategory = 'arcade' | 'creative' | 'puzzle' | 'ambient';

export type ExperienceDifficulty = 'easy' | 'medium' | 'hard' | 'sandbox';

export type ExperienceStatus = 'planned' | 'prototype' | 'ready';

export type RendererPreference = 'auto' | 'webgpu' | 'webgl';

export type RendererBackend = 'webgpu' | 'webgl' | 'none';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface ExperienceManifest {
  day: number;
  slug: string;
  category: ExperienceCategory;
  difficulty: ExperienceDifficulty;
  status: ExperienceStatus;
  accentColor: string;
  icon: string;
  supportsWebGPU: boolean;
  hasAudio: boolean;
}

export interface ExperienceProgress {
  visited: boolean;
  completed: boolean;
  bestScore: number | null;
  playCount: number;
  lastPlayedAt: string | null;
  data: Record<string, unknown>;
}

export interface RendererCapabilities {
  webgpuSupported: boolean;
  webgl2Supported: boolean;
  webglSupported: boolean;
  activeBackend: RendererBackend;
  fallbackReason: string | null;
  adapterName: string | null;
}

export interface GameSDKContext {
  manifest: ExperienceManifest;
  progress: ExperienceProgress;
  language: SupportedLanguage;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  muted: boolean;
  volume: number;
  rendererBackend: RendererBackend;
  markVisited: () => void;
  markCompleted: (score?: number) => void;
  updateBestScore: (score: number) => void;
  setCustomData: (key: string, value: unknown) => void;
  resetProgress: () => void;
  playChime: (frequency?: number, duration?: number) => void;
}
