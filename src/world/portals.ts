import type { DistrictId } from './districts';

export interface PortalPlacement {
  slug: string;
  day: number;
  districtId: Exclude<DistrictId, 'overview'>;
  position: [number, number, number];
  rotationY: number;
}

export interface WorldCollider {
  x: number;
  z: number;
  radius: number;
}

export const WORLD_RADIUS = 22.8;

/**
 * Simplified circular collision volumes for smooth character sliding.
 */
export const WORLD_COLLIDERS: readonly WorldCollider[] = [
  // Giant Christmas Tree
  { x: 0, z: 0, radius: 2.55 },
  // Wooden houses
  { x: -4.2, z: -6.2, radius: 1.85 },
  { x: 4.6, z: -5.8, radius: 1.95 },
  { x: -5.2, z: 7.2, radius: 1.8 },
  { x: -1.4, z: 8.8, radius: 1.75 },
  { x: 11.4, z: -2.1, radius: 1.65 },
  // Santa's Workshop
  { x: -9.8, z: 1.2, radius: 2.95 },
  // Santa's Mountain range bases
  { x: 0, z: -14.5, radius: 6.2 },
  { x: -6.8, z: -13.0, radius: 4.6 },
  { x: 6.9, z: -13.3, radius: 4.8 },
  { x: -12.2, z: -11.3, radius: 3.9 },
  { x: 12.5, z: -11.7, radius: 4.0 },
] as const;

/**
 * Resolves circle collisions against obstacles and clamps to the island boundary.
 */
export function resolveCharacterCollisions(
  x: number,
  z: number,
  characterRadius = 0.45,
): { x: number; z: number } {
  let nx = x;
  let nz = z;

  for (const col of WORLD_COLLIDERS) {
    const dx = nx - col.x;
    const dz = nz - col.z;
    const minDist = col.radius + characterRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.0001;
      const push = minDist - dist;
      nx += (dx / dist) * push;
      nz += (dz / dist) * push;
    }
  }

  const maxR = WORLD_RADIUS - characterRadius;
  const rSq = nx * nx + nz * nz;
  if (rSq > maxR * maxR) {
    const r = Math.sqrt(rSq);
    nx = (nx / r) * maxR;
    nz = (nz / r) * maxR;
  }

  return { x: nx, z: nz };
}

/**
 * All 24 magical portals distributed evenly across the 6 districts (4 per district).
 */
export const PORTAL_PLACEMENTS: readonly PortalPlacement[] = [
  // Starshine Plaza (4)
  { slug: 'frostlight-village', day: 1, districtId: 'starshine-plaza', position: [3.4, 0, 3.6], rotationY: -0.75 },
  { slug: 'ornament-forge', day: 5, districtId: 'starshine-plaza', position: [-3.4, 0, 3.8], rotationY: 0.72 },
  { slug: 'pine-tree-trimmer', day: 17, districtId: 'starshine-plaza', position: [3.6, 0, -2.6], rotationY: -2.2 },
  { slug: 'bells-sequencer', day: 22, districtId: 'starshine-plaza', position: [-3.5, 0, -2.8], rotationY: 2.2 },

  // Toymakers District (4)
  { slug: 'gingerbread-architect', day: 4, districtId: 'toymakers-district', position: [-7.2, 0, -1.6], rotationY: 1.0 },
  { slug: 'cookie-rhythm-bakery', day: 12, districtId: 'toymakers-district', position: [-13.2, 0, 2.2], rotationY: 1.55 },
  { slug: 'elven-workshop-sort', day: 19, districtId: 'toymakers-district', position: [-11.5, 0, 7.6], rotationY: 0.4 },
  { slug: 'hot-cocoa-alchemy', day: 21, districtId: 'toymakers-district', position: [-7.8, 0, 7.8], rotationY: -0.25 },

  // Frosty Forest (4)
  { slug: 'snowflake-studio', day: 3, districtId: 'frosty-forest', position: [-7.2, 0, -5.2], rotationY: 0.6 },
  { slug: 'reindeer-obstacle-run', day: 13, districtId: 'frosty-forest', position: [-12.6, 0, -5.1], rotationY: 1.05 },
  { slug: 'frost-crystals-lab', day: 18, districtId: 'frosty-forest', position: [-15.2, 0, -1.8], rotationY: 1.45 },
  { slug: 'igloo-shadow-theater', day: 23, districtId: 'frosty-forest', position: [-15.5, 0, 4.6], rotationY: 1.85 },

  // Snow Adventure Park (4)
  { slug: 'gift-drop-precision', day: 8, districtId: 'snow-adventure-park', position: [6.5, 0, -1.4], rotationY: -1.1 },
  { slug: 'snowman-sculptor', day: 9, districtId: 'snow-adventure-park', position: [10.6, 0, 0.2], rotationY: -1.45 },
  { slug: 'fireplace-ambience', day: 14, districtId: 'snow-adventure-park', position: [14.2, 0, 1.4], rotationY: -1.6 },
  { slug: 'snowball-duel', day: 15, districtId: 'snow-adventure-park', position: [14.4, 0, 5.2], rotationY: -2.0 },

  // Aurora Lake (4)
  { slug: 'aurora-melody', day: 6, districtId: 'aurora-lake', position: [2.2, 0, 9.6], rotationY: 0.2 },
  { slug: 'ice-skating-rink', day: 7, districtId: 'aurora-lake', position: [4.6, 0, 13.6], rotationY: 2.9 },
  { slug: 'lantern-drift', day: 10, districtId: 'aurora-lake', position: [10.2, 0, 13.1], rotationY: -2.75 },
  { slug: 'polar-express-switch', day: 11, districtId: 'aurora-lake', position: [11.8, 0, 8.8], rotationY: -1.9 },

  // Santa's Mountain (4)
  { slug: 'sleigh-rush', day: 2, districtId: 'santas-mountain', position: [-2.8, 0, -7.8], rotationY: 0.15 },
  { slug: 'winter-constellations', day: 16, districtId: 'santas-mountain', position: [2.8, 0, -7.8], rotationY: -0.15 },
  { slug: 'northern-lights-flight', day: 20, districtId: 'santas-mountain', position: [7.6, 0, -5.6], rotationY: -0.8 },
  { slug: 'midnight-countdown', day: 24, districtId: 'santas-mountain', position: [0, 0, -6.2], rotationY: 0 },
] as const;

/**
 * Unlocks all 24 experiences after December 24, 2026 (local time).
 * Before Dec 25, 2026, experiences unlock day by day from Dec 1 to Dec 24.
 */
export function isExperienceUnlockedByDate(day: number, now: Date = new Date()): boolean {
  const unlockAllDate = new Date(2026, 11, 24, 23, 59, 59, 999);
  if (now.getTime() > unlockAllDate.getTime()) {
    return true;
  }
  const year = now.getFullYear();
  if (year > 2026) return true;
  if (year === 2026 && now.getMonth() === 11) {
    return now.getDate() >= day;
  }
  return false;
}
