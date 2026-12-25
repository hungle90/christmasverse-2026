import { describe, expect, it } from 'vitest';
import enLegacy from './locales/en.json';
import viLegacy from './locales/vi.json';
import enCommon from '../locales/en/common.json';
import enNav from '../locales/en/navigation.json';
import enHome from '../locales/en/homepage.json';
import enGames from '../locales/en/games.json';
import enInstructions from '../locales/en/instructions.json';
import enAchievements from '../locales/en/achievements.json';
import enCard from '../locales/en/greeting-card.json';
import enSettings from '../locales/en/settings.json';
import enErrors from '../locales/en/errors.json';
import viCommon from '../locales/vi/common.json';
import viNav from '../locales/vi/navigation.json';
import viHome from '../locales/vi/homepage.json';
import viGames from '../locales/vi/games.json';
import viInstructions from '../locales/vi/instructions.json';
import viAchievements from '../locales/vi/achievements.json';
import viCard from '../locales/vi/greeting-card.json';
import viSettings from '../locales/vi/settings.json';
import viErrors from '../locales/vi/errors.json';
import { switchLocalePath, detectPreferredLocale } from './routing';
import { formatNumber } from './format';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('Strict bilingual localization parity & routing', () => {
  it('maintains 100% key parity across all 9 modular VI and EN namespaces', () => {
    const pairs: Array<[string, Record<string, unknown>, Record<string, unknown>]> = [
      ['common', enCommon, viCommon],
      ['navigation', enNav, viNav],
      ['homepage', enHome, viHome],
      ['games', enGames, viGames],
      ['instructions', enInstructions, viInstructions],
      ['achievements', enAchievements, viAchievements],
      ['greeting-card', enCard, viCard],
      ['settings', enSettings, viSettings],
      ['errors', enErrors, viErrors],
    ];

    for (const [ns, enObj, viObj] of pairs) {
      expect(collectKeys(viObj), `Namespace "${ns}" mismatch`).toEqual(collectKeys(enObj));
    }
  });

  it('maintains 100% key parity between root vi.json and en.json catalogs', () => {
    expect(collectKeys(viLegacy)).toEqual(collectKeys(enLegacy));
  });

  it('preserves current page and query string when switching locale routes', () => {
    expect(switchLocalePath('/vi/play/05', '', 'en')).toBe('/en/play/05');
    expect(switchLocalePath('/en/greeting-card', '?card=abc', 'vi')).toBe(
      '/vi/greeting-card?card=abc',
    );
    expect(switchLocalePath('/vi/', '', 'en')).toBe('/en/');
  });

  it('prioritizes explicit URL locale over stored language', () => {
    expect(detectPreferredLocale('/vi/play/05', 'en')).toBe('vi');
    expect(detectPreferredLocale('/en/collection', 'vi')).toBe('en');
    expect(detectPreferredLocale('/play/05', 'vi')).toBe('vi');
  });

  it('formats numbers using regional Intl locales', () => {
    expect(formatNumber(12500, 'en')).toBe('12,500');
    expect(formatNumber(12500, 'vi')).toBe('12.500');
  });
});
