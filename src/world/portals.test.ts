import { describe, expect, it } from 'vitest';
import {
  isExperienceUnlockedByDate,
  PORTAL_PLACEMENTS,
  resolveCharacterCollisions,
  WORLD_RADIUS,
} from './portals';
import { getExperienceBySlug } from '../experiences/registry';

describe('Christmasverse portals and collisions', () => {
  it('places 24 unique portals (4 per district)', () => {
    expect(PORTAL_PLACEMENTS).toHaveLength(24);
    const slugs = new Set(PORTAL_PLACEMENTS.map((p) => p.slug));
    expect(slugs.size).toBe(24);

    const perDistrict: Record<string, number> = {};
    for (const p of PORTAL_PLACEMENTS) {
      expect(getExperienceBySlug(p.slug)).toBeDefined();
      perDistrict[p.districtId] = (perDistrict[p.districtId] ?? 0) + 1;
    }

    for (const count of Object.values(perDistrict)) {
      expect(count).toBe(4);
    }
  });

  it('unlocks all experiences after December 24, 2026', () => {
    const afterChristmas = new Date(2026, 11, 25, 10, 0, 0);
    for (let day = 1; day <= 24; day += 1) {
      expect(isExperienceUnlockedByDate(day, afterChristmas)).toBe(true);
    }
  });

  it('unlocks progressively before December 25, 2026', () => {
    const dec10 = new Date(2026, 11, 10, 12, 0, 0);
    expect(isExperienceUnlockedByDate(10, dec10)).toBe(true);
    expect(isExperienceUnlockedByDate(11, dec10)).toBe(false);
  });

  it('pushes character out of the central tree collider and clamps to island boundary', () => {
    const pushed = resolveCharacterCollisions(0.5, 0);
    expect(Math.hypot(pushed.x, pushed.z)).toBeGreaterThanOrEqual(2.9);

    const clamped = resolveCharacterCollisions(50, 0);
    expect(Math.hypot(clamped.x, clamped.z)).toBeLessThanOrEqual(WORLD_RADIUS);
  });
});
