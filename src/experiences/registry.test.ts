import { describe, expect, it } from 'vitest';
import { EXPERIENCES, getExperienceBySlug } from './registry';
import { getExperienceSlugByDayParam, getPlayRouteForDay, hasExperienceModule } from './loader';
import en from '../i18n/locales/en.json';
import vi from '../i18n/locales/vi.json';

describe('EXPERIENCES registry', () => {
  it('contains exactly 24 unique experiences numbered 1 to 24', () => {
    expect(EXPERIENCES).toHaveLength(24);
    const days = EXPERIENCES.map((e) => e.day);
    expect(days).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));

    const slugs = new Set(EXPERIENCES.map((e) => e.slug));
    expect(slugs.size).toBe(24);
  });

  it('resolves experiences by slug', () => {
    expect(getExperienceBySlug('snowflake-studio')?.day).toBe(3);
    expect(getExperienceBySlug('does-not-exist')).toBeUndefined();
  });

  it('has complete EN and VI translations for every experience', () => {
    const enExp = en.experiences as Record<string, { title: string; description: string }>;
    const viExp = vi.experiences as Record<string, { title: string; description: string }>;

    for (const item of EXPERIENCES) {
      expect(enExp[item.slug]?.title).toBeTruthy();
      expect(enExp[item.slug]?.description).toBeTruthy();
      expect(viExp[item.slug]?.title).toBeTruthy();
      expect(viExp[item.slug]?.description).toBeTruthy();
    }
  });

  it('resolves all 24 /play/:id routes and registers all 24 playable lazy modules', () => {
    for (let d = 1; d <= 24; d += 1) {
      const padded = String(d).padStart(2, '0');
      const slug = getExperienceSlugByDayParam(padded);
      expect(slug).toBeTruthy();
      expect(getPlayRouteForDay(d)).toBe(`/play/${padded}`);
      expect(hasExperienceModule(slug!)).toBe(true);
    }
    expect(EXPERIENCES.every((e) => e.status === 'ready')).toBe(true);
  });
});
