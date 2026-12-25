import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle2, Search } from 'lucide-react';
import { EXPERIENCES } from '../experiences/registry';
import { getPlayRouteForDay } from '../experiences/loader';
import { useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { localizePath } from '../i18n/routing';
import { ExperienceIcon } from '../components/ExperienceIcon';
import type { ExperienceCategory } from '../sdk/types';

const CATEGORIES: Array<'all' | ExperienceCategory> = [
  'all',
  'arcade',
  'creative',
  'puzzle',
  'ambient',
];

export function ExperiencesDirectoryPage() {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);
  const records = useProgressStore((s) => s.records);
  const [category, setCategory] = useState<'all' | ExperienceCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXPERIENCES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const title = t(`experiences.${item.slug}.title`).toLowerCase();
      const desc = t(`experiences.${item.slug}.description`).toLowerCase();
      return title.includes(q) || desc.includes(q);
    });
  }, [category, query, t]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <Link
        to={localizePath('/', language)}
        className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('studio.backToVillage')}
      </Link>

      <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
        {t('gamesNs.directoryTitle')}
      </h1>
      <p className="mt-1 text-sm text-slate-300">{t('gamesNs.directorySubtitle')}</p>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === cat
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {t(`filters.${cat}`)}
            </button>
          ))}
        </div>

        <label className="relative block w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('filters.searchPlaceholder')}
            className="w-full rounded-full border border-white/12 bg-black/35 py-2 pl-10 pr-4 text-sm text-white focus:border-amber-300/60 focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => {
          const completed = Boolean(records[item.slug]?.completed);
          return (
            <Link
              key={item.slug}
              to={localizePath(getPlayRouteForDay(item.day), language)}
              className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-1 hover:border-amber-300/40"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8"
                  style={{ color: item.accentColor }}
                >
                  <ExperienceIcon name={item.icon} className="h-5 w-5" />
                </div>
                {completed && <CheckCircle2 className="h-5 w-5 text-emerald-300" />}
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">
                {t(`experiences.${item.slug}.title`)}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                {t(`experiences.${item.slug}.description`)}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
