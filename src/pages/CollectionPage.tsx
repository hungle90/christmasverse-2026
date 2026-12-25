import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { EXPERIENCES } from '../experiences/registry';
import { getPlayRouteForDay } from '../experiences/loader';
import { DEFAULT_AVATARS, useProgressStore } from '../stores/useProgressStore';
import {
  computeAchievements,
  exportCompletionCertificatePng,
} from '../features/collection/achievements';
import { useSettingsStore } from '../stores/useSettingsStore';
import { ExperienceIcon } from '../components/ExperienceIcon';

export function CollectionPage() {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);

  const profile = useProgressStore((s) => s.profile);
  const records = useProgressStore((s) => s.records);
  const placedOrnaments = useProgressStore((s) => s.placedOrnaments);
  const updateProfile = useProgressStore((s) => s.updateProfile);
  const placeOrnament = useProgressStore((s) => s.placeOrnament);
  const clearOrnaments = useProgressStore((s) => s.clearOrnaments);
  const resetAll = useProgressStore((s) => s.resetAll);

  const [selectedOrnamentSlug, setSelectedOrnamentSlug] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedList = useMemo(
    () => EXPERIENCES.filter((e) => records[e.slug]?.completed),
    [records],
  );
  const badges = useMemo(() => computeAchievements(records), [records]);

  const recentlyPlayed = useMemo(() => {
    return EXPERIENCES.filter((e) => records[e.slug]?.lastPlayedAt)
      .sort((a, b) =>
        (records[b.slug].lastPlayedAt ?? '').localeCompare(records[a.slug].lastPlayedAt ?? ''),
      )
      .slice(0, 6);
  }, [records]);

  const pct = Math.round((completedList.length / 24) * 100);

  const handleTreeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedOrnamentSlug) return;
    const manifest = EXPERIENCES.find((x) => x.slug === selectedOrnamentSlug);
    if (!manifest || !records[selectedOrnamentSlug]?.completed) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(18, Math.min(82, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));
    placeOrnament({
      slug: manifest.slug,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      color: manifest.accentColor,
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('studio.backToVillage')}
          </Link>
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            {t('collection.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-300">{t('collection.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportCompletionCertificatePng({
              displayName: profile.displayName,
              completedCount: completedList.length,
              starsCount: completedList.length,
              language,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          <Download className="h-4 w-4" />
          {t('collection.downloadCert')}
        </button>
      </div>

      {/* Player Profile & Progress Bar */}
      <section className="glass-panel grid grid-cols-1 gap-6 rounded-3xl p-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-amber-400/15 text-4xl ring-1 ring-amber-300/35">
            {profile.avatar}
          </div>
          <div className="flex-1 space-y-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t('collection.displayName')}
              </span>
              <input
                type="text"
                maxLength={32}
                value={profile.displayName}
                onChange={(e) => updateProfile({ displayName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-base font-semibold text-white focus:border-amber-300 focus:outline-none"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => updateProfile({ avatar: av })}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-base transition ${
                    profile.avatar === av
                      ? 'bg-amber-400 ring-2 ring-white'
                      : 'bg-white/8 hover:bg-white/15'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-white">
              {t('collection.progressTitle', { count: completedList.length })}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
              {completedList.length} / 24
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 via-amber-300 to-rose-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">{t('collection.localNote')}</p>
        </div>
      </section>

      {/* Personal Christmas Tree + Ornaments Shelf */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="glass-panel flex flex-col items-center rounded-3xl p-6">
          <div className="flex w-full items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-white">
              {t('collection.myTree')}
            </h2>
            <button
              type="button"
              onClick={clearOrnaments}
              className="text-xs text-slate-300 hover:text-rose-200"
            >
              {t('collection.clearTree')}
            </button>
          </div>
          <p className="mt-1 w-full text-xs text-slate-400">
            {t('collection.treeHint')}
          </p>

          <div
            onClick={handleTreeClick}
            className="relative mt-4 flex h-80 w-full max-w-xs cursor-crosshair items-center justify-center rounded-2xl bg-[#071b29]"
          >
            <svg viewBox="0 0 240 280" className="h-full w-full">
              <polygon points="120,24 68,108 172,108" fill="#137a57" />
              <polygon points="120,66 52,172 188,172" fill="#116b4d" />
              <polygon points="120,120 34,238 206,238" fill="#0f5c43" />
              <rect x="104" y="238" width="32" height="28" rx="4" fill="#5c3a21" />
              <circle cx="120" cy="24" r="10" fill="#fde047" />
            </svg>

            {placedOrnaments.map((orn) => (
              <span
                key={orn.slug}
                className="pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-lg ring-2 ring-white/70"
                style={{
                  left: `${orn.x}%`,
                  top: `${orn.y}%`,
                  backgroundColor: orn.color,
                }}
              />
            ))}
          </div>
        </section>

        {/* Collectible Ornaments Shelf */}
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold text-white">
            {t('collection.ornamentsTitle')}
          </h2>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {EXPERIENCES.map((item) => {
              const earned = Boolean(records[item.slug]?.completed);
              const selected = selectedOrnamentSlug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  disabled={!earned}
                  onClick={() => setSelectedOrnamentSlug(item.slug)}
                  title={t(`experiences.${item.slug}.title`)}
                  className={`flex aspect-square flex-col items-center justify-center rounded-2xl border p-1.5 transition ${
                    selected
                      ? 'border-amber-300 bg-amber-400/25 scale-105'
                      : earned
                        ? 'border-white/20 bg-white/8 hover:bg-white/15'
                        : 'border-white/6 bg-black/25 opacity-40'
                  }`}
                >
                  <ExperienceIcon
                    name={item.icon}
                    className="h-5 w-5"
                    style={{ color: earned ? item.accentColor : '#64748b' }}
                  />
                  <span className="mt-1 text-[10px] font-mono text-slate-300">
                    {String(item.day).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Achievement Badges */}
      <section className="glass-panel mt-6 rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-300" />
          <h2 className="font-display text-xl font-semibold text-white">
            {t('collection.badgesTitle')}
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 text-center ${
                b.unlocked
                  ? 'border-amber-300/40 bg-amber-400/12'
                  : 'border-white/8 bg-black/20 opacity-55'
              }`}
            >
              <span className="text-3xl">{b.icon}</span>
              <p className="mt-2 text-xs font-semibold text-white">
                {t(`collection.badges.${b.id}`)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-amber-200">
                {b.progress}/{b.goal}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Played & Best Scores */}
      <section className="glass-panel mt-6 rounded-3xl p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-teal-300" />
            <h2 className="font-display text-xl font-semibold text-white">
              {t('collection.recentTitle')}
            </h2>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/30 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('settings.data.resetProgress')}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                }}
                className="rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                {t('collection.confirmReset')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-200"
              >
                {t('world.close')}
              </button>
            </div>
          )}
        </div>

        {recentlyPlayed.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">{t('collection.emptyRecent')}</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyPlayed.map((item) => {
              const rec = records[item.slug];
              return (
                <Link
                  key={item.slug}
                  to={item.status === 'ready' ? getPlayRouteForDay(item.day) : `/experience/${item.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition hover:border-amber-300/40"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t(`experiences.${item.slug}.title`)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {rec?.bestScore !== null ? t('card.bestScore', { score: rec.bestScore }) : t('card.visited')}
                    </p>
                  </div>
                  {rec?.completed && <CheckCircle2 className="h-5 w-5 text-emerald-300" />}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
