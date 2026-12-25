# SPEC.md — Christmasverse 2026 Product Specification

## 1. Vision & Goals

Christmasverse 2026 is an original, free, client-side interactive winter universe featuring **24 distinct mini-games and creative sandboxes**. Inspired by the spirit of seasonal digital advent calendars, it delivers:

- Fast, playful, bite-sized experiences playable on desktop and mobile.
- An atmospheric, cozy, high-craft visual aesthetic ("Starlit Pine & Warm Hearth").
- Zero backend or paid API requirements.
- Full **English (`en`)** and **Vietnamese (`vi`)** localization.

## 2. Target Audience & Devices

- Desktop browsers (Chrome, Edge, Safari, Firefox) with mouse + keyboard.
- Mobile browsers (iOS Safari, Android Chrome) with touch controls.
- Capable of running with WebGPU when available, and smoothly falling back to WebGL2 everywhere else.

## 3. Core Functional Requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Hub page displaying all 24 experiences with filtering (All / Arcade / Creative / Puzzle / Ambient) and progress summary. |
| FR-02 | Each experience has an independent, shareable URL: `/experience/:slug`. |
| FR-03 | Bilingual UI (`en` and `vi`) switchable at any time and persisted in LocalStorage. |
| FR-04 | Settings page (`/settings`) for Language, Renderer Mode (Auto WebGPU / Force WebGL), Graphics Quality (Low / Medium / High), Audio Mute & Volume, Reduced Motion, and Reset Progress. |
| FR-05 | LocalStorage persistence for player progress (visited, completed, best score, custom data, last played timestamp). |
| FR-06 | Shared Game SDK (`src/sdk/`) injected into every experience shell. |
| FR-07 | Global and per-experience Error Boundaries with retry/home actions and GPU context-loss fallback. |
| FR-08 | Original visual identity and procedural assets documented in `ASSET_LICENSES.md`. |

## 4. The 24 Experiences Catalog

| Day | Slug | Name (EN) | Category | Difficulty |
| --- | --- | --- | --- | --- |
| 01 | `frostlight-village` | Frostlight Village | Ambient | Sandbox |
| 02 | `sleigh-rush` | Sleigh Rush | Arcade | Medium |
| 03 | `snowflake-studio` | Snowflake Studio | Creative | Sandbox |
| 04 | `gingerbread-architect` | Gingerbread Architect | Creative | Sandbox |
| 05 | `ornament-forge` | Ornament Forge | Creative | Sandbox |
| 06 | `aurora-melody` | Aurora Melody | Creative | Easy |
| 07 | `ice-skating-rink` | Ice Skating Rink | Arcade | Easy |
| 08 | `gift-drop-precision` | Gift Drop Precision | Arcade | Medium |
| 09 | `snowman-sculptor` | Snowman Sculptor | Creative | Sandbox |
| 10 | `lantern-drift` | Lantern Drift | Ambient | Sandbox |
| 11 | `polar-express-switch` | Polar Express Switch | Puzzle | Medium |
| 12 | `cookie-rhythm-bakery` | Cookie Rhythm Bakery | Arcade | Hard |
| 13 | `reindeer-obstacle-run` | Reindeer Obstacle Run | Arcade | Medium |
| 14 | `fireplace-ambience` | Fireplace Ambience | Ambient | Sandbox |
| 15 | `snowball-duel` | Snowball Duel | Arcade | Medium |
| 16 | `winter-constellations` | Winter Constellations | Ambient | Easy |
| 17 | `pine-tree-trimmer` | Pine Tree Trimmer | Creative | Sandbox |
| 18 | `frost-crystals-lab` | Frost Crystals Lab | Creative | Sandbox |
| 19 | `elven-workshop-sort` | Elven Workshop Sort | Puzzle | Hard |
| 20 | `northern-lights-flight` | Northern Lights Flight | Ambient | Easy |
| 21 | `hot-cocoa-alchemy` | Hot Cocoa Alchemy | Creative | Sandbox |
| 22 | `bells-sequencer` | Bells Sequencer | Creative | Easy |
| 23 | `igloo-shadow-theater` | Igloo Shadow Theater | Ambient | Sandbox |
| 24 | `midnight-countdown` | Midnight Countdown | Ambient | Easy |

## 5. Non-Functional Requirements

- **Performance**: Initial hub shell loads quickly; each experience is code-split via dynamic `import()`.
- **Accessibility**: Semantic HTML, keyboard navigation, focus states, ARIA labels, and Reduced Motion support.
- **Reliability**: Graceful degradation when WebGPU or WebGL is unavailable or context is lost.
- **Maintainability**: Strict TypeScript (`noEmit`), ESLint-clean patterns, unit tests with Vitest, and Playwright smoke tests.

## 6. Out of Scope for Phase 0

- Full gameplay implementations for all 24 experiences.
- Backend services, authentication, leaderboards, or paid external APIs.
