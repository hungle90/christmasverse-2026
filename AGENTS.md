# AGENTS.md — Christmasverse 2026

Instructions for AI coding agents and contributors working in this repository.

## Project Identity

- **Name**: Christmasverse 2026
- **Concept**: Original interactive Christmas universe with 24 independent mini-games and creative experiences, each reachable via its own URL.
- **Inspiration**: General seasonal advent/experience hub concept only. All branding, layouts, code, shaders, audio, and 3D assets MUST be original.
- **External APIs**: Zero paid API dependencies. Everything runs client-side.

## Tech Stack

- React 19 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Tailwind CSS v4 + Zustand
- React Router v7 + i18next / react-i18next (EN + VI)
- WebGPU detection with automatic WebGL2 fallback
- Vitest (unit/component tests) + Playwright (E2E tests)

## Non-Negotiable Rules

1. **Strict Bilingual Separation (`vi` & `en`)**:
   - Independent localized routes: `/vi/...` and `/en/...` (preserving current page when switching, e.g. `/vi/play/05` → `/en/play/05`).
   - Flag switcher in the top-right header (`🇻🇳 VI` / `🇬🇧 EN`).
   - Modular translation files live under `src/locales/vi/` and `src/locales/en/` (`common`, `navigation`, `homepage`, `games`, `instructions`, `achievements`, `greeting-card`, `settings`, `errors`).
   - Never display mixed bilingual UI text in headings, buttons, or greetings (except proper names, brand names, and user-generated text).
   - Never overwrite manually typed greeting-card messages when switching interface language.
   - Maintain 100% key parity verified by `src/i18n/parity.test.ts`.
2. **Modular 24-Experience Architecture**:
   - Each experience lives in `src/experiences/<slug>/`.
   - Each experience MUST be lazy-loaded via `React.lazy` in the registry so the initial bundle stays small.
   - Each experience MUST receive context from the Shared Game SDK (`src/sdk/`) and NOT directly access `localStorage` or global audio state.
3. **Resilience**:
   - Wrap every 3D canvas and experience route in `ExperienceErrorBoundary` + WebGL/WebGPU context-loss handling.
   - Always support **WebGPU with automatic WebGL fallback** and expose a manual override in Settings.
4. **Performance & Accessibility**:
   - Respect `prefers-reduced-motion` and the in-app Reduced Motion toggle.
   - Provide responsive layouts for both desktop and mobile viewports (including touch-friendly controls).
   - Clean up Three.js geometries, materials, textures, RAF loops, and Web Audio nodes on unmount.
5. **Licensing**:
   - Every new third-party library, font, texture, model, or audio asset MUST be recorded in `ASSET_LICENSES.md`.
   - Prefer procedural geometry, GLSL/WGSL/TSL shaders, and Web Audio synthesis for original zero-dependency assets.

## Mandatory Localization Rules

- Maintain two complete language versions: /vi/ and /en/.
- Vietnamese and English interfaces must remain separate.
- Never mix languages in system-generated UI.
- All user-facing text must use i18n translation keys.
- Every new feature must include Vietnamese and English translations.
- Preserve user-generated content when switching languages.
- Never duplicate business logic for localization.
- Test both language versions before completing any task.
- Missing translations are considered implementation defects.

## Common Commands

```bash
npm run dev          # Start Vite development server
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
npm run test         # Run Vitest unit tests
npm run test:e2e     # Run Playwright E2E tests
npm run build        # Production build (typecheck + vite build)
npm run preview      # Preview production build locally
```

## Directory Layout

- `src/app/` — App shell, providers, router, global styles
- `src/components/` — Reusable UI primitives, layout chrome, error boundaries
- `src/components/three/` — Shared R3F/WebGPU canvas wrapper and festive backdrop
- `src/experiences/` — Registry of 24 experiences + lazy experience modules
- `src/i18n/` — i18next initialization and `en`/`vi` translation catalogs
- `src/pages/` — Route-level pages (`HomePage`, `ExperiencePage`, `SettingsPage`, `NotFoundPage`)
- `src/sdk/` — Shared Game SDK (types, progress, audio, renderer detection, experience hook)
- `src/stores/` — Zustand stores (settings, progress) persisted to LocalStorage
- `tests/e2e/` — Playwright smoke & integration specs

## Workflow Before Marking Work Done

1. Run `npm run typecheck`.
2. Run `npm run test`.
3. Run `npm run build`.
4. Verify no console errors in the app.
5. Update `TASKS.md` and `ASSET_LICENSES.md` when applicable.
