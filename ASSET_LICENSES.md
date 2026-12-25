# ASSET_LICENSES.md — Asset Provenance & Licenses

Christmasverse 2026 prioritizes **original procedural assets** (code-generated geometry, shaders, and Web Audio synthesis) with zero paid API dependencies.

## Original Assets (Project-Authored)

| Asset | Type | Author | License | Notes |
| --- | --- | --- | --- | --- |
| Procedural Starfield & Falling Snow | 3D Geometry / Points (Three.js) | Christmasverse 2026 | Project License (MIT) | Generated dynamically in `src/components/three/FestiveBackdrop.tsx` and `src/world/components/Snowfall.tsx` |
| Aurora Twilight Backdrop & GLSL Sky | Procedural GLSL ShaderMaterial | Christmasverse 2026 | Project License (MIT) | Pure code in `src/world/components/SkyAndAurora.tsx`, no external bitmaps |
| Stylized Miniature 3D Christmas Village | Procedural Three.js Geometry | Christmasverse 2026 | Project License (MIT) | Giant tree, houses, workshop, market stalls, lake, mountains, snowmen, candy canes, Santa & reindeer in `src/world/` |
| Festive UI Chimes | Web Audio API Synthesis | Christmasverse 2026 | Project License (MIT) | Generated dynamically in `src/sdk/audio.ts` |
| App Icon (`public/favicon.svg`) | Original SVG | Christmasverse 2026 | Project License (MIT) | Minimal vector geometric snowflake/star mark |

## Open-Source Software Dependencies

| Package | License | Usage |
| --- | --- | --- |
| `react`, `react-dom` | MIT | UI runtime |
| `three` | MIT | 3D rendering engine (WebGL / WebGPU support) |
| `@react-three/fiber`, `@react-three/drei` | MIT | React renderer & helpers for Three.js |
| `tailwindcss` | MIT | Utility-first CSS styling |
| `zustand` | MIT | Client state management & LocalStorage persistence |
| `react-router-dom` | MIT | Client-side routing for independent experience URLs |
| `i18next`, `react-i18next` | MIT | EN / VI internationalization |
| `lucide-react` | ISC | UI icons |
| `vite` | MIT | Build tool & dev server |
| `vitest`, `@testing-library/react` | MIT | Unit and component testing |
| `@playwright/test` | Apache-2.0 | End-to-end browser testing |

## Fonts

- System UI font stack (`Inter`, `system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, sans-serif) with serif display fallback (`Georgia`, `Times New Roman`, serif) to guarantee zero external font requests, full Vietnamese diacritic support, and offline reliability.
