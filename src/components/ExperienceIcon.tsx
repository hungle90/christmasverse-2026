import {
  Bell,
  Cloud,
  Coffee,
  Compass,
  Cookie,
  Flame,
  Gem,
  Gift,
  GitFork,
  Home,
  Layers,
  Moon,
  Music,
  Palette,
  PartyPopper,
  Snowflake,
  Sparkles,
  Star,
  Target,
  Trees,
  Wand2,
  Wind,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  bell: Bell,
  cloud: Cloud,
  coffee: Coffee,
  compass: Compass,
  cookie: Cookie,
  flame: Flame,
  gem: Gem,
  gift: Gift,
  'git-fork': GitFork,
  home: Home,
  layers: Layers,
  moon: Moon,
  music: Music,
  palette: Palette,
  'party-popper': PartyPopper,
  snowflake: Snowflake,
  sparkles: Sparkles,
  star: Star,
  target: Target,
  trees: Trees,
  'wand-2': Wand2,
  wind: Wind,
  zap: Zap,
};

export function ExperienceIcon({
  name,
  className,
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon className={className} style={style} aria-hidden="true" />;
}
