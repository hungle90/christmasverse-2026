export type DistrictId =
  | 'overview'
  | 'starshine-plaza'
  | 'toymakers-district'
  | 'frosty-forest'
  | 'snow-adventure-park'
  | 'aurora-lake'
  | 'santas-mountain';

export interface DistrictDefinition {
  id: DistrictId;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  accentColor: string;
  featuredSlugs: string[];
}

export const DISTRICTS: readonly DistrictDefinition[] = [
  {
    id: 'overview',
    cameraPosition: [18, 12.5, 22],
    cameraTarget: [0, 2.2, -1],
    accentColor: '#fcd34d',
    featuredSlugs: ['frostlight-village', 'midnight-countdown'],
  },
  {
    id: 'starshine-plaza',
    cameraPosition: [6.8, 4.6, 8.2],
    cameraTarget: [0, 2.8, 0],
    accentColor: '#fbbf24',
    featuredSlugs: ['pine-tree-trimmer', 'ornament-forge', 'bells-sequencer'],
  },
  {
    id: 'toymakers-district',
    cameraPosition: [-15.2, 5.4, 9.8],
    cameraTarget: [-8.8, 1.8, 1.8],
    accentColor: '#fb7185',
    featuredSlugs: ['gingerbread-architect', 'elven-workshop-sort', 'cookie-rhythm-bakery'],
  },
  {
    id: 'frosty-forest',
    cameraPosition: [-16.8, 6.2, -3.5],
    cameraTarget: [-10.2, 1.5, -8.5],
    accentColor: '#4ade80',
    featuredSlugs: ['snowflake-studio', 'frost-crystals-lab', 'reindeer-obstacle-run'],
  },
  {
    id: 'snow-adventure-park',
    cameraPosition: [16.8, 5.2, 9.2],
    cameraTarget: [9.5, 1.6, 2.5],
    accentColor: '#38bdf8',
    featuredSlugs: ['snowball-duel', 'snowman-sculptor', 'gift-drop-precision'],
  },
  {
    id: 'aurora-lake',
    cameraPosition: [14.5, 4.8, 16.5],
    cameraTarget: [6.2, 0.8, 8.2],
    accentColor: '#2dd4bf',
    featuredSlugs: ['aurora-melody', 'ice-skating-rink', 'lantern-drift'],
  },
  {
    id: 'santas-mountain',
    cameraPosition: [9.5, 10.2, -2.5],
    cameraTarget: [0, 5.5, -14.5],
    accentColor: '#c084fc',
    featuredSlugs: ['sleigh-rush', 'northern-lights-flight', 'winter-constellations'],
  },
] as const;

export const DISTRICT_BY_ID: Record<DistrictId, DistrictDefinition> = DISTRICTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DistrictId, DistrictDefinition>,
);
