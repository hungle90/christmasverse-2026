# PLAN.md — Christmasverse 2026 Delivery Roadmap

## Phase 0 — Foundation & Architecture (Current)
- Define project specs, architecture, agent rules, roadmap, tasks, and asset license log.
- Scaffold Vite + React + TypeScript + Tailwind CSS + R3F + Drei + Zustand + React Router + i18next.
- Implement WebGPU capability detection with WebGL fallback.
- Implement Shared Game SDK (`src/sdk/`), LocalStorage progress store, and settings store.
- Build responsive bilingual Hub page, Experience shell route (`/experience/:slug`), Settings page, and Error Boundaries.
- Configure Vitest unit tests and Playwright E2E smoke tests.
- Pass typecheck, unit tests, production build, and dev server verification.

## Phase 1 — Vertical Slice & Core Assets (Experiences 1–4)
- Build reusable procedural 3D helpers (pine trees, snow terrain, gift boxes, warm lights, Web Audio chimes).
- Implement **Frostlight Village** (`frostlight-village`), **Snowflake Studio** (`snowflake-studio`), **Sleigh Rush** (`sleigh-rush`), and **Fireplace Ambience** (`fireplace-ambience`).
- Benchmark WebGPU vs WebGL performance on desktop and mobile.

## Phase 2 — Creative & Audio Experiences (Experiences 5–10)
- Implement **Gingerbread Architect**, **Ornament Forge**, **Aurora Melody**, **Snowman Sculptor**, **Pine Tree Trimmer**, and **Bells Sequencer**.
- Add optional client-side PNG screenshot/share export for creative studios.

## Phase 3 — Arcade & Physics Experiences (Experiences 11–16)
- Implement **Ice Skating Rink**, **Gift Drop Precision**, **Cookie Rhythm Bakery**, **Reindeer Obstacle Run**, **Snowball Duel**, and **Elven Workshop Sort**.
- Add responsive touch controls and mobile HUD layouts.

## Phase 4 — Puzzle, Ambient & Finale (Experiences 17–24)
- Implement **Polar Express Switch**, **Lantern Drift**, **Winter Constellations**, **Frost Crystals Lab**, **Northern Lights Flight**, **Hot Cocoa Alchemy**, **Igloo Shadow Theater**, and **Midnight Countdown**.

## Phase 5 — Polish, Accessibility & Release
- Full Playwright E2E pass across all 24 URLs.
- Performance & bundle audit (route chunks, draw calls, texture budgets).
- Accessibility audit (keyboard focus, contrast, reduced motion, screen reader labels).
- Final bilingual EN/VI copy review and production deployment.
