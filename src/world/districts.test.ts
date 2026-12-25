import { describe, expect, it } from 'vitest';
import { DISTRICTS } from './districts';
import { getExperienceBySlug } from '../experiences/registry';
import en from '../i18n/locales/en.json';
import vi from '../i18n/locales/vi.json';

describe('Christmasverse 2026 world districts', () => {
  it('defines overview plus all 6 distinct districts', () => {
    const ids = DISTRICTS.map((d) => d.id);
    expect(ids).toEqual([
      'overview',
      'starshine-plaza',
      'toymakers-district',
      'frosty-forest',
      'snow-adventure-park',
      'aurora-lake',
      'santas-mountain',
    ]);
  });

  it('links only valid experience slugs', () => {
    for (const district of DISTRICTS) {
      for (const slug of district.featuredSlugs) {
        expect(getExperienceBySlug(slug)).toBeDefined();
      }
    }
  });

  it('has complete EN and VI translations and intro greetings', () => {
    expect(en.world.introTitle).toBe('Merry Christmas 2026');
    expect(en.world.introSubtitle).toBe('Happy New Year 2027');
    expect(vi.world.introTitle).toBe('Giáng sinh an lành 2026');
    expect(vi.world.introSubtitle).toBe('Chúc mừng năm mới 2027');

    const enDistricts = en.world.districts as Record<string, { name: string; description: string }>;
    const viDistricts = vi.world.districts as Record<string, { name: string; description: string }>;

    for (const district of DISTRICTS) {
      expect(enDistricts[district.id]?.name).toBeTruthy();
      expect(enDistricts[district.id]?.description).toBeTruthy();
      expect(viDistricts[district.id]?.name).toBeTruthy();
      expect(viDistricts[district.id]?.description).toBeTruthy();
    }
  });
});
