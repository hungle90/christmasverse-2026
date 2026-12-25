# TASKS.md — Christmasverse 2026

## Phase 0: Foundation & Architecture

- [x] Create `AGENTS.md`
- [x] Create `README.md`
- [x] Create `SPEC.md`
- [x] Create `ARCHITECTURE.md`
- [x] Create `PLAN.md`
- [x] Create `TASKS.md`
- [x] Create `ASSET_LICENSES.md`
- [x] Scaffold Vite + React + TypeScript + Tailwind CSS project
- [x] Install Three.js, React Three Fiber, Drei, Zustand, React Router, i18next, Lucide, Vitest, Playwright
- [x] Implement WebGPU detection with WebGL fallback (`src/sdk/renderer.ts`)
- [x] Implement LocalStorage-backed stores (`useSettingsStore`, `useProgressStore`)
- [x] Implement Shared Game SDK (`src/sdk/`) and Web Audio chime utility
- [x] Implement EN & VI localization catalogs (`src/i18n/`)
- [x] Implement 24-experience registry (`src/experiences/registry.ts`) and lazy loader shell
- [x] Build Global & Experience Error Boundaries
- [x] Build responsive Hub page, Experience shell page, Settings page, and 404 page
- [x] Write Vitest unit tests and Playwright E2E smoke test
- [x] Run typecheck, unit tests, production build, and verify dev server starts cleanly

## Phase 0.5: Main 3D Christmasverse 2026 World

- [x] Implement full-screen stylized miniature 3D Christmas village (`src/world/ChristmasWorld.tsx`)
- [x] Build giant decorated Christmas tree, wooden houses, Christmas market, presents, snowmen, candy canes, pine forests, and lampposts
- [x] Build Santa's Workshop with smoking chimney and warm windows
- [x] Build frozen Aurora Lake with pier, snowy mountains, and summit beacon chalet
- [x] Build animated Santa Claus and flying reindeer sleigh with glowing lead nose and sparkle trail
- [x] Build starry sky dome, custom GLSL northern lights ribbons, and animated snowfall
- [x] Divide world into 6 distinct districts (Starshine Plaza, Toymakers District, Frosty Forest, Snow Adventure Park, Aurora Lake, Santa's Mountain) + Overview
- [x] Implement skippable cinematic intro with bilingual EN/VI greetings
- [x] Add Low / Medium / High graphics settings toggle in world HUD and Settings
- [x] Ensure graceful WebGPU/WebGL fallback and context-loss recovery
- [x] Add unit tests for districts and bilingual greetings (`src/world/districts.test.ts`)
- [x] Implement 3D winter explorer **Lumi** (`src/world/components/LumiCharacter.tsx`) with Idle, Walk, Run, Jump, Wave, and Celebrate animations
- [x] Implement desktop controls (WASD/Arrows, Space, Shift, E, Mouse camera, M map) and mobile controls (virtual joystick, jump, interact, swipe camera)
- [x] Implement smooth third-person follow camera and circle collision detection with island clamping (`src/world/portals.ts`)
- [x] Place 24 original magical portals across all 6 districts (`src/world/components/MagicalPortals.tsx`)
- [x] Add Portal Preview Card showing name, thumbnail, description, completion status, unlock date status (all unlocked after Dec 24, 2026), and unavailable-in-development state
- [x] Implement interactive World Map modal (`M`) with live Lumi marker and clickable portal pins (`src/components/WorldMapModal.tsx`)
- [x] Implement Advent Calendar Directory modal (`src/components/AdventCalendarModal.tsx`)
- [x] Implement Automatic Cinematic Tour camera looping through all 6 districts
- [x] Add unit tests for portals, unlock dates, and collision resolution (`src/world/portals.test.ts`)
- [ ] Run final Playwright/browser QA across desktop and mobile viewports

## Phase 1: Six Original Creative Experiences (`/play/:id`)

- [x] Build shared studio shell (`src/experiences/shared/CreativeStudioFrame.tsx`) with Save, Reset, PNG Export, Share, and Return to Village
- [x] Add `/play/:id` route support in `src/App.tsx`, `src/pages/ExperiencePage.tsx`, and `src/experiences/loader.ts`
- [x] **Game 01 — Crystal Garden** (`/play/01`): procedural growing crystals, colors, branching patterns, glow slider
- [x] **Game 04 — Gingerbread Architect** (`/play/04`): modular walls, roofs, windows, doors, candies, candy canes, rotation, grid snap, undo
- [x] **Game 05 — Magic Christmas Tree** (`/play/05`): customizable 3D tree, ornaments, stars, ribbons, lights, candy canes, gifts, wishes, save, share, PNG export
- [x] **Game 09 — Aurora Painter** (`/play/09`): interactive sky ribbon painting with colors, widths, glow effects, undo
- [x] **Game 17 — Ice Sculpture Studio** (`/play/17`): translucent geometric shapes, scale, height, rotation, material customization
- [x] **Game 18 — Pocket Snow World** (`/play/18`): interactive snow globe with houses, trees, trains, snowmen, mountains, virtual shaking, snow intensity
- [x] Full EN/VI translations, portal/calendar links to `/play/:id`, and completion progress saving via Shared Game SDK

## Phase 2: Six Original Action & Adventure Games (`/play/:id`)

- [x] Build shared `ActionGameFrame` (`src/experiences/shared/ActionGameFrame.tsx`) with tutorial, pause/resume, restart, difficulty selector, score/best, and completion tracking
- [x] **Game 06 — Snowball Defender** (`/play/06`): rolling snow boulders, golden bonus targets, combo multiplier, accuracy, timer
- [x] **Game 07 — Lost Lanterns** (`/play/07`): 3D winter forest exploration, 6 missing lanterns, glowing exit shrine, mobile D-pad
- [x] **Game 08 — Polar Sleigh Cup** (`/play/08`): 3 tracks, steering/acceleration/braking, boost pads, 3-lap timing, AI opponents
- [x] **Game 13 — Snowman Skyline** (`/play/13`): 2.5D platformer, 2 stages, snowy floating islands, checkpoints, collectible snowflakes
- [x] **Game 14 — Frozen Reflex** (`/play/14`): 3×3 ice-tile memory & reflex challenge with speed progression, lives, and personal best
- [x] **Game 16 — Present Airdrop** (`/play/16`): flight delivery game with altitude, wind, marked chimneys, and accuracy tracking
- [x] Updated EN/VI catalogs and lazy-route tests (`12/12` implemented routes verified)

## Phase 3: Final Six Original Experiences (`/play/:id`)

- [x] **Game 15 — The Memory Attic** (`/play/15`): 4×4 festive memory-matching puzzle restoring 8 seasonal memories
- [x] **Game 20 — Cozy Cabin Simulator** (`/play/20`): interactive 3D wooden cabin with time of day, fireplace color/warmth, fairy lights, and window snow
- [x] **Game 21 — Wishing Forest** (`/play/21`): release wishes, gratitude notes, and 2027 goals as glowing floating 3D sky lanterns
- [x] **Game 22 — Christmas Market Quest** (`/play/22`): virtual-coin market shopping simulation with gift list and custom wrapping paper
- [x] **Game 23 — Magic of the Stars** (`/play/23`): interactive constellation builder with colors, custom naming, and PNG export
- [x] **Game 24 — Christmas Grand Finale** (`/play/24`): cinematic 3D celebration with giant tree, aurora, flying Santa, snowfall, golden light waves, fireworks unlocked by achievement stars, and EN/VI 2026/2027 greetings
- [x] Verified all **24 `/play/01`–`/play/24` routes** and **18 implemented lazy modules** in unit tests

## Phase 4: Greeting Card Studio (`/greeting-card`)

- [x] Implement personalized bilingual Greeting Card Studio at `/greeting-card` (`src/pages/GreetingCardPage.tsx`)
- [x] Create 6 original templates (`Classic Christmas`, `Golden Christmas`, `Snowy Village`, `Santa's Journey`, `Aurora Night`, `New Year 2027`) + color palettes + decoration toggles
- [x] Include exact Vietnamese & English default messages with dynamic recipient name
- [x] Implement cross-device shareable URL encoding (`src/features/greeting-card/codec.ts`) with input validation & sanitization (zero reliance on sender's LocalStorage)
- [x] Implement crisp `1200×750` HTML5 Canvas PNG export with Vietnamese Unicode font & line wrapping (`src/features/greeting-card/renderCardCanvas.ts`)
- [x] Add Copy Greeting, Web Share API with share-link fallback, and unit tests (`src/features/greeting-card/codec.test.ts`)

## Phase 5: Unified Progression & Collection (`/collection`)

- [x] Upgraded `useProgressStore` to versioned LocalStorage (`version: 2`) with `migrateProgressState` (`src/stores/useProgressStore.ts`)
- [x] Added local player profile (`displayName`, `avatar`), zero registration required, no fake global leaderboards
- [x] Added collectible ornaments (24), magical stars, achievement badges, and downloadable Completion Certificate PNG (`src/features/collection/achievements.ts`)
- [x] Created interactive `/collection` page with personal Christmas tree ornament placement, recently played history, best scores, and safe reset confirmation (`src/pages/CollectionPage.tsx`)
- [x] Added unit tests for v1→v2 migration, profile updates, ornament placement, and achievements (`src/stores/useProgressStore.test.ts`)

## Phase 6: Visual Polish & Performance Optimization

- [x] Replaced individual pine tree meshes with **`InstancedPineForest`** (`src/world/components/InstancedPineForest.tsx`), expanding the forest to 38 trees while reducing draw calls to 4 instanced meshes with full GPU geometry disposal
- [x] Added **visibility-based animation pause** (`src/hooks/usePageVisibility.ts`) wired into `ChristmasWorld.tsx` to pause heavy 3D loops when the tab is hidden
- [x] Added soft additive **bloom halo spheres** around the giant Christmas tree star topper and plaza lampposts for warm cinematic radiance
- [x] Added animated **LoadingScreen** (`src/components/LoadingScreen.tsx`) for smooth lazy-loaded route transitions in `ExperiencePage.tsx`

## Phase 7: Final QA, Audit & Deployment Config

- [x] Added SPA direct URL routing configs: `public/_redirects` (Cloudflare Pages & Netlify), `vercel.json` (Vercel), and `netlify.toml` (Netlify)
- [x] Updated `README.md` with installation, scripts, deployment, 24-experience directory, browser requirements, and known limitations
- [x] Created honest `TEST_REPORT.md` documenting executed test results, build metrics, and remaining limitations
## Phase 8: Strict Audit Fixes — 24/24 Playable Experiences

- [x] **Game 02 — Sleigh Rush** (`/play/02`): arcade chimney-dodging flight with Easy/Normal/Hard & touch/Space controls
- [x] **Game 03 — Snowflake Studio** (`/play/03`): procedural symmetrical fractal snowflake studio with PNG export
- [x] **Game 10 — Lantern Drift** (`/play/10`): serene floating river lantern experience with PNG export
- [x] **Game 11 — Polar Express Switch** (`/play/11`): train track-switch routing puzzle
- [x] **Game 12 — Cookie Rhythm Bakery** (`/play/12`): 3-lane rhythm cookie-baking game
- [x] **Game 19 — Elven Workshop Sort** (`/play/19`): fast-paced toy sorting puzzle
- [x] Fixed stale E2E selector in `tests/e2e/smoke.spec.ts` (`Advent` / `/play/` links)
- [x] Updated `registry.test.ts` to assert **24/24 `status: 'ready'` & lazy modules registered**
## Phase 9: Strict Bilingual `/vi/` & `/en/` Localization

- [x] Created all 18 modular translation files under `src/locales/vi/` and `src/locales/en/` (`common`, `navigation`, `homepage`, `games`, `instructions`, `achievements`, `greeting-card`, `settings`, `errors`)
- [x] Implemented locale-prefixed routing (`/vi/...` and `/en/...`) including `/experiences`, `/play/01`–`/play/24`, `/greeting-card`, `/collection`, `/settings`, `/about`
- [x] Added top-right `🇻🇳 VI` / `🇬🇧 EN` flag switcher preserving current page, query string, progress, and settings
- [x] Implemented `LocaleDocumentSync` updating `<html lang>`, `<title>`, `<meta name="description">`, `canonical`, and `hreflang` (`vi`, `en`, `x-default`)
- [x] Added Intl formatting helpers (`vi-VN` / `en-GB`) in `src/i18n/format.ts`
- [x] Removed mixed-language greeting from `ChristmasGrandFinale` (`/play/24`)
- [x] Added automated translation key parity & routing tests (`src/i18n/parity.test.ts`)
- [x] Updated `AGENTS.md` with strict bilingual rules

- [ ] Phase 1: Vertical slice (Experiences 1–4)
- [ ] Phase 2: Creative & audio studios (Experiences 5–10)
- [ ] Phase 3: Arcade & physics mini-games (Experiences 11–16)
- [ ] Phase 4: Puzzle, ambient & Midnight Countdown finale (Experiences 17–24)
- [ ] Phase 5: Full QA, accessibility, performance tuning, and release
