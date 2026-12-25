import { Suspense, lazy, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { EXPERIENCES } from '../experiences/registry';
import { EXPERIENCE_LOADERS, getExperienceSlugByDayParam } from '../experiences/loader';
import { useGameSDK } from '../sdk';
import { ExperienceErrorBoundary } from '../components/ErrorBoundary';
import { ExperienceIcon } from '../components/ExperienceIcon';
import { LoadingScreen } from '../components/LoadingScreen';

function ExperienceBlueprintView({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  useEffect(() => {
    sdk?.markVisited();
    // Mark visit once per slug navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!sdk) return null;

  const { manifest, progress, rendererBackend, quality, reducedMotion } = sdk;
  const dayLabel = String(manifest.day).padStart(2, '0');
  const sharePath = `/experience/${manifest.slug}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-2">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: manifest.accentColor }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/6 ring-1 ring-white/15"
            style={{ color: manifest.accentColor }}
          >
            <ExperienceIcon name={manifest.icon} className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/90">
              {t('card.day', { day: dayLabel })} · {t(`filters.${manifest.category}`)} ·{' '}
              {t(`difficulty.${manifest.difficulty}`)}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-4xl">
              {t(`experiences.${manifest.slug}.title`)}
            </h1>
          </div>
        </div>

        <p className="relative z-10 mt-5 text-base leading-relaxed text-slate-300">
          {t(`experiences.${manifest.slug}.description`)}
        </p>

        <div className="relative z-10 mt-6 rounded-2xl border border-amber-300/25 bg-amber-300/8 p-5">
          <h2 className="text-sm font-semibold text-amber-200">
            {t('experience.phaseNoticeTitle')}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200/90">
            {t('experience.phaseNoticeBody')}
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-black/30 px-3 py-2 font-mono text-xs text-teal-200">
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {t('experience.shareUrl')}: {sharePath}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              sdk.markCompleted((progress.bestScore ?? 0) + 100);
              sdk.playChime(783.99, 0.25);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            {t('experience.markComplete')}
          </button>
          <button
            type="button"
            onClick={() => sdk.playChime(659.25, 0.22)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <Volume2 className="h-4 w-4 text-teal-300" />
            {t('experience.playChime')}
          </button>
          <button
            type="button"
            onClick={sdk.resetProgress}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-rose-300/40 hover:text-rose-200"
          >
            <RotateCcw className="h-4 w-4" />
            {t('experience.resetThis')}
          </button>
        </div>
      </section>

      <aside className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold text-white">
          {t('experience.sdkTitle')}
        </h2>
        <dl className="mt-4 divide-y divide-white/8 text-sm">
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkVisited')}</dt>
            <dd className="font-medium text-white">
              {progress.visited ? t('experience.yes') : t('experience.no')}
            </dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkPlayCount')}</dt>
            <dd className="font-medium text-white">{progress.playCount}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkBestScore')}</dt>
            <dd className="font-medium text-amber-200">
              {progress.bestScore ?? t('experience.none')}
            </dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkBackend')}</dt>
            <dd className="font-semibold uppercase text-teal-200">{rendererBackend}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkQuality')}</dt>
            <dd className="capitalize text-white">{t(`settings.quality.${quality}`)}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-slate-400">{t('experience.sdkMotion')}</dt>
            <dd className="text-white">
              {reducedMotion ? t('settings.motion.enabled') : t('settings.motion.disabled')}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

export function ExperiencePage() {
  const { slug: slugParam, id: dayParam } = useParams<{ slug?: string; id?: string }>();
  const slug = useMemo(() => {
    if (slugParam) return slugParam;
    if (dayParam) return getExperienceSlugByDayParam(dayParam) ?? '';
    return '';
  }, [slugParam, dayParam]);
  const { t } = useTranslation();

  const index = useMemo(
    () => EXPERIENCES.findIndex((item) => item.slug === slug),
    [slug],
  );
  const manifest = index >= 0 ? EXPERIENCES[index] : undefined;
  const prev = index > 0 ? EXPERIENCES[index - 1] : null;
  const next = index >= 0 && index < EXPERIENCES.length - 1 ? EXPERIENCES[index + 1] : null;

  const LazyModule = useMemo(() => {
    const importer = EXPERIENCE_LOADERS[slug];
    return importer ? lazy(importer) : null;
  }, [slug]);

  if (!manifest) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
        <div className="glass-panel w-full rounded-3xl p-8">
          <h1 className="font-display text-3xl font-semibold text-white">
            {t('experience.notFoundTitle')}
          </h1>
          <p className="mt-3 text-sm text-slate-300">{t('experience.notFoundDesc')}</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('nav.backToHub')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('nav.backToHub')}
        </Link>

        <div className="flex items-center gap-2">
          {prev && (
            <Link
              to={`/experience/${prev.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('experience.prev')}
            </Link>
          )}
          {next && (
            <Link
              to={`/experience/${next.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              {t('experience.next')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <ExperienceErrorBoundary resetKey={slug}>
        {LazyModule ? (
          <Suspense fallback={<LoadingScreen label={t(`experiences.${slug}.title`)} />}>
            <LazyModule slug={slug} />
          </Suspense>
        ) : (
          <ExperienceBlueprintView slug={slug} />
        )}
      </ExperienceErrorBoundary>
    </div>
  );
}
