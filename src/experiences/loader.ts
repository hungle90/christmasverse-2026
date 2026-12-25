import type { ComponentType } from 'react';
import { EXPERIENCES } from './registry';

export interface ExperienceComponentProps {
  slug: string;
}

type ExperienceImporter = () => Promise<{ default: ComponentType<ExperienceComponentProps> }>;

/**
 * Lazy-loaded experience module registry keyed by slug.
 */
export const EXPERIENCE_LOADERS: Partial<Record<string, ExperienceImporter>> = {
  'frostlight-village': () => import('./crystal-garden'),
  'sleigh-rush': () => import('./sleigh-rush'),
  'snowflake-studio': () => import('./snowflake-studio'),
  'gingerbread-architect': () => import('./gingerbread-architect'),
  'ornament-forge': () => import('./magic-christmas-tree'),
  'aurora-melody': () => import('./snowball-defender'),
  'ice-skating-rink': () => import('./lost-lanterns'),
  'gift-drop-precision': () => import('./polar-sleigh-cup'),
  'snowman-sculptor': () => import('./aurora-painter'),
  'lantern-drift': () => import('./lantern-drift'),
  'polar-express-switch': () => import('./polar-express-switch'),
  'cookie-rhythm-bakery': () => import('./cookie-rhythm-bakery'),
  'reindeer-obstacle-run': () => import('./snowman-skyline'),
  'fireplace-ambience': () => import('./frozen-reflex'),
  'snowball-duel': () => import('./memory-attic'),
  'winter-constellations': () => import('./present-airdrop'),
  'pine-tree-trimmer': () => import('./ice-sculpture-studio'),
  'frost-crystals-lab': () => import('./pocket-snow-world'),
  'elven-workshop-sort': () => import('./elven-workshop-sort'),
  'northern-lights-flight': () => import('./cozy-cabin-simulator'),
  'hot-cocoa-alchemy': () => import('./wishing-forest'),
  'bells-sequencer': () => import('./christmas-market-quest'),
  'igloo-shadow-theater': () => import('./magic-of-the-stars'),
  'midnight-countdown': () => import('./christmas-grand-finale'),
};

export function hasExperienceModule(slug: string): boolean {
  return Boolean(EXPERIENCE_LOADERS[slug]);
}

export function getExperienceSlugByDayParam(dayParam: string): string | undefined {
  const num = Number.parseInt(dayParam, 10);
  if (!Number.isFinite(num) || num < 1 || num > 24) return undefined;
  return EXPERIENCES.find((e) => e.day === num)?.slug;
}

export function getPlayRouteForDay(day: number): string {
  return `/play/${String(day).padStart(2, '0')}`;
}
