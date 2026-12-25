# ARCHITECTURE.md — Christmasverse 2026

## 1. High-Level Architecture

Christmasverse 2026 is a modular single-page application (SPA) built around a thin platform shell, a **Shared Game SDK**, and **24 lazy-loaded experience modules**.

```text
┌──────────────────────────────────────────────────────────┐
│                     App Shell (React)                    │
│  GlobalErrorBoundary -> Router -> Layout (Header/Footer) │
├──────────────┬───────────────────┬───────────────────────┤
│   Hub Page   │  Experience Page  │    Settings Page      │
│  (24 Cards)  │ (Boundary + SDK)  │ (Prefs + GPU + Data)  │
└──────┬───────┴─────────┬─────────┴──────────┬────────────┘
       │                 │                    │
┌──────▼─────────────────▼────────────────────▼────────────┐
│                   Shared Game SDK                        │
│  useGameSDK · Audio Engine · Renderer Detector · Save    │
├────────────────────────┬─────────────────────────────────┤
│  Zustand Stores        │  3D Canvas Layer (R3F + Drei)   │
│  - useSettingsStore    │  - WebGPU probe & WebGL fallback│
│  - useProgressStore    │  - Context-loss recovery        │
│  (LocalStorage persist)│  - Procedural festive backdrop  │
└────────────────────────┴─────────────────────────────────┘
```

## 2. Routing Strategy

- `/` — Hub landing page with 3D festive backdrop, category filter, search, and 24-experience grid.
- `/experience/:slug` — Independent URL for each of the 24 experiences. Resolves metadata from `EXPERIENCES` registry and mounts `ExperienceShell` with an isolated `ExperienceErrorBoundary`.
- `/settings` — User preferences (language, renderer backend preference, graphics quality, audio, reduced motion, data reset).
- `*` — Friendly localized 404 Not Found page with link back to the hub.

## 3. WebGPU with WebGL Fallback Strategy

`src/sdk/renderer.ts` detects graphics capabilities safely without crashing on unsupported browsers:

1. Checks `navigator.gpu` and attempts `requestAdapter()` with a graceful `try/catch`.
2. Checks WebGL2 / WebGL1 availability via an offscreen `<canvas>` context probe.
3. Combines detected capabilities with the user's preference (`auto` | `webgpu` | `webgl`) from `useSettingsStore`.
4. Returns the active backend (`'webgpu' | 'webgl' | 'none'`), adapter metadata (if available), and reason for fallback.
5. `FestiveCanvas` renders React Three Fiber's `<Canvas>` and listens for `webglcontextlost` / `webglcontextrestored`. When WebGPU is active and supported, Three.js WebGPU backend (`three/webgpu`) can be opted into per-experience while WebGL remains the rock-solid universal fallback. When `backend === 'none'` or reduced-motion/low-power triggers fallback, a pure CSS animated aurora/starfield renders instead.

## 4. Shared Game SDK (`src/sdk/`)

Every experience receives a standardized context via `useGameSDK(slug)`:

- **Metadata**: Experience manifest entry (`day`, `slug`, `category`, `accentColor`, etc.).
- **Progress API**: `markVisited()`, `complete(score?)`, `updateBestScore(score)`, `setCustomData(key, value)`, `reset()`.
- **Settings**: `language`, `quality`, `reducedMotion`, `rendererBackend`.
- **Audio API**: `muted`, `volume`, `playTone(freq, duration)` (original zero-dependency Web Audio synthesizer for UI & chime cues).
- **Analytics/Events**: Lightweight local lifecycle hooks ready for future expansion without external trackers.

## 5. State Management (Zustand + LocalStorage)

- `src/stores/useSettingsStore.ts` — Persisted under key `christmasverse_2026_settings`.
  - `language`: `'en' | 'vi'`
  - `rendererPreference`: `'auto' | 'webgpu' | 'webgl'`
  - `quality`: `'low' | 'medium' | 'high'`
  - `muted`: `boolean`
  - `volume`: `number` (`0..1`)
  - `reducedMotion`: `boolean`
- `src/stores/useProgressStore.ts` — Persisted under key `christmasverse_2026_progress`.
  - `records`: `Record<string, ExperienceProgress>`
  - Tracks `visited`, `completed`, `bestScore`, `playCount`, `lastPlayedAt`, and `data`.

## 6. Localization (`i18next`)

- `src/i18n/index.ts` configures `i18next` with `en` and `vi` resources.
- Initial language reads from LocalStorage settings store, then browser language (`navigator.language` starting with `vi`), defaulting to `en`.
- Experience titles and descriptions are keyed by slug (`experiences.<slug>.title` and `experiences.<slug>.description`).

## 7. Error Boundaries

- `GlobalErrorBoundary` wraps the entire React tree.
- `ExperienceErrorBoundary` wraps each individual experience route so a crash inside one mini-game never breaks the hub or navigation.
- GPU context-loss UI lets players reload the canvas or switch to WebGL fallback.

## 8. Adding a New Experience

1. Create `src/experiences/<slug>/index.tsx` exporting a default React component using `useGameSDK('<slug>')`.
2. Register its lazy loader in `src/experiences/loader.ts`.
3. Update its `status` in `src/experiences/registry.ts` from `'planned'` to `'ready'` (or `'prototype'`).
4. Ensure all text uses `en.json` and `vi.json`.
5. Add a unit or smoke test for the experience.
