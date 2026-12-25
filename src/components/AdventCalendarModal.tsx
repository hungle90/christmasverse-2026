import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Lock, Search, Sparkles, Unlock, X } from 'lucide-react';
import { EXPERIENCES } from '../experiences/registry';
import { useProgressStore } from '../stores/useProgressStore';
import { isExperienceUnlockedByDate } from '../world/portals';
import { getPlayRouteForDay } from '../experiences/loader';
import { ExperienceIcon } from './ExperienceIcon';
import type { ExperienceCategory } from '../sdk/types';

const CATEGORIES: Array<'all' | ExperienceCategory> = [
  'all',
  'arcade',
  'creative',
  'puzzle',
  'ambient',
];

export function AdventCalendarModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const records = useProgressStore((s) => s.records);
  const [category, setCategory] = useState<'all' | ExperienceCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXPERIENCES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const title = t(`experiences.${item.slug}.title`).toLowerCase();
      const desc = t(`experiences.${item.slug}.description`).toLowerCase();
      return title.includes(q) || desc.includes(q) || item.slug.includes(q);
    });
  }, [category, query, t]);

  if (!open) return null;

  const allUnlocked = isExperienceUnlockedByDate(24);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#05111c]/90 backdrop-blur-xl"
      role="dialog"
      aria-label={t('world.calendar.title')}
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {allUnlocked ? t('world.calendar.allUnlocked') : t('world.calendar.unlocking')}
            </span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
              {t('world.calendar.title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15"
          >
            <X className="h-4 w-4" />
            {t('world.closeCatalog')}
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categories">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`filters.${cat}`)}
                </button>
              );
            })}
          </div>

          <label className="relative block w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('filters.searchPlaceholder')}
              className="w-full rounded-full border border-white/12 bg-black/35 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/20"
            />
          </label>
        </div>

        <div
          id="experiences-grid"
          className="mt-6 grid grid-cols-1 gap-4 pb-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((item) => {
            const unlocked = isExperienceUnlockedByDate(item.day);
            const completed = Boolean(records[item.slug]?.completed);
            const isPlayable = item.status === 'ready';
            const dayLabel = String(item.day).padStart(2, '0');

            return (
              <Link
                key={item.slug}
                to={isPlayable ? getPlayRouteForDay(item.day) : `/experience/${item.slug}`}
                onClick={onClose}
                className="glass-card group flex flex-col justify-between overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-amber-300/40"
              >
                <div
                  className="relative flex h-24 items-center justify-between px-4"
                  style={{
                    background: `radial-gradient(circle at 20% 50%, ${item.accentColor}4d, #071926 85%)`,
                  }}
                >
                  <span className="font-display text-3xl font-semibold text-white/90">
                    {dayLabel}
                  </span>
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/35 ring-1 ring-white/20"
                    style={{ color: item.accentColor }}
                  >
                    <ExperienceIcon name={item.icon} className="h-5 w-5" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/8 px-2 py-0.5 text-slate-200">
                      {unlocked ? (
                        <Unlock className="h-3 w-3 text-emerald-300" />
                      ) : (
                        <Lock className="h-3 w-3 text-amber-300" />
                      )}
                      {unlocked ? t('world.portal.unlocked') : t('world.portal.locked')}
                    </span>

                    {completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        {t('card.completed')}
                      </span>
                    ) : !isPlayable ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-amber-200">
                        <Clock className="h-3 w-3" />
                        {t('world.portal.unavailableDev')}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                    {t(`experiences.${item.slug}.title`)}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {t(`experiences.${item.slug}.description`)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
