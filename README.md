# Christmasverse 2026

An original interactive 3D Christmas universe containing **24 independent experience routes**, a stylized miniature 3D village with explorer **Lumi**, a bilingual **Greeting Card Studio**, and a unified **Collection & Progress** system—built 100% client-side with zero paid API dependencies.

## Features

- **Full-Screen 3D Christmas Village (`/`)** — Giant decorated Christmas tree with golden bloom halo, snow-covered wooden houses, Christmas market, Santa's Workshop with animated smoke, frozen Aurora Lake with pier, snowy mountains, instanced pine forest (38 trees in 4 instanced meshes), candy canes, snowmen, flying Santa & reindeer, custom GLSL northern lights, animated snowfall, and a skippable bilingual intro (*Merry Christmas 2026 / Happy New Year 2027* · *Giáng sinh an lành 2026 / Chúc mừng năm mới 2027*).
- **Six Distinct Districts** — Starshine Plaza, Toymakers District, Frosty Forest, Snow Adventure Park, Aurora Lake, and Santa's Mountain.
- **Lumi 3D Explorer** — 6 procedural animations (`idle`, `walk`, `run`, `jump`, `wave`, `celebrate`), desktop (`WASD`/Arrows, `Shift`, `Space`, `E`, `M`, mouse drag) and mobile (virtual joystick, jump, interact, swipe camera) controls, collision detection, and automatic **Cinematic Tour** mode.
- **24 Magical Portals, World Map (`M`) & Advent Calendar** — All 24 experiences unlock after December 24, 2026.
- **24/24 Playable Experiences** — Every single slot from `/play/01` to `/play/24` is lazy-loaded via `React.lazy` with shared `CreativeStudioFrame` (Save, Reset, Share, PNG export) and `ActionGameFrame` (tutorial, difficulty, pause, restart, best score).
- **Greeting Card Studio (`/greeting-card`)** — 6 original templates, EN/VI defaults, live snowfall preview, `1200×750` HTML5 Canvas PNG export, Web Share API fallback, and **cross-device shareable URLs** (`?card=...`, zero reliance on sender's LocalStorage).
- **Collection & Progress (`/collection`)** — Versioned LocalStorage (`version: 2`) with migration, local player profile & avatar, 24 collectible ornaments on an interactive personal Christmas tree, 6 achievement badges, recently played scores, and downloadable Completion Certificate PNG.
- **Settings (`/settings`)** — EN/VI language switch, WebGPU auto / WebGL manual fallback, Low/Medium/High quality, audio mute & volume, reduced motion, and reset controls.

## Installation & Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E smoke tests |
| `npm run build` | Typecheck + Vite production build (`dist/`) |
| `npm run preview` | Preview production build locally |

## Deployment

Direct SPA URL routing (`/play/:id`, `/experience/:slug`, `/greeting-card`, `/collection`, `/settings`) is pre-configured for:

- **Cloudflare Pages**: Uses [`public/_redirects`](./public/_redirects) (`/* /index.html 200`). Build command: `npm run build`, output directory: `dist`.
- **Vercel**: Uses [`vercel.json`](./vercel.json) rewrites & immutable asset caching.
- **Netlify**: Uses [`netlify.toml`](./netlify.toml) build & SPA redirect rules.

## Experience Directory (`/play/01` – `/play/24`)

| Day | Route | Experience | Status |
| --- | --- | --- | --- |
| 01 | `/play/01` | Crystal Garden | Playable |
| 02 | `/play/02` | Sleigh Rush | Playable |
| 03 | `/play/03` | Snowflake Studio | Playable |
| 04 | `/play/04` | Gingerbread Architect | Playable |
| 05 | `/play/05` | Magic Christmas Tree | Playable |
| 06 | `/play/06` | Snowball Defender | Playable |
| 07 | `/play/07` | Lost Lanterns | Playable |
| 08 | `/play/08` | Polar Sleigh Cup | Playable |
| 09 | `/play/09` | Aurora Painter | Playable |
| 10 | `/play/10` | Lantern Drift | Playable |
| 11 | `/play/11` | Polar Express Switch | Playable |
| 12 | `/play/12` | Cookie Rhythm Bakery | Playable |
| 13 | `/play/13` | Snowman Skyline | Playable |
| 14 | `/play/14` | Frozen Reflex | Playable |
| 15 | `/play/15` | The Memory Attic | Playable |
| 16 | `/play/16` | Present Airdrop | Playable |
| 17 | `/play/17` | Ice Sculpture Studio | Playable |
| 18 | `/play/18` | Pocket Snow World | Playable |
| 19 | `/play/19` | Elven Workshop Sort | Playable |
| 20 | `/play/20` | Cozy Cabin Simulator | Playable |
| 21 | `/play/21` | Wishing Forest | Playable |
| 22 | `/play/22` | Christmas Market Quest | Playable |
| 23 | `/play/23` | Magic of the Stars | Playable |
| 24 | `/play/24` | Christmas Grand Finale | Playable |

## Browser Requirements

- Modern desktop or mobile browser (Chrome, Edge, Safari, Firefox).
- **WebGPU** used when detected & available; **WebGL2/WebGL** automatic fallback; graceful 2D/CSS fallback when GPU context is unavailable or lost.

## Known Limitations

- Audio uses lightweight procedural Web Audio API synthesis (no external licensed MP3 tracks).
- Progress is stored exclusively in browser `localStorage` (no backend accounts or global leaderboards).
- ESLint is not configured in this repository; strict TypeScript (`tsc --noEmit`) serves as static analysis.

## Documentation

- [SPEC.md](./SPEC.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [PLAN.md](./PLAN.md) · [TASKS.md](./TASKS.md) · [TEST_REPORT.md](./TEST_REPORT.md) · [AGENTS.md](./AGENTS.md) · [ASSET_LICENSES.md](./ASSET_LICENSES.md)
