import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Clock, Lock, Unlock, X } from 'lucide-react';
import { getExperienceBySlug } from '../experiences/registry';
import { useProgressStore } from '../stores/useProgressStore';
import { isExperienceUnlockedByDate } from '../world/portals';
import { getPlayRouteForDay } from '../experiences/loader';
import { ExperienceIcon } from './ExperienceIcon';

export function PortalPreviewCard({
  slug,
  onClose,
}: {
  slug: string | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const manifest = slug ? getExperienceBySlug(slug) : undefined;
  const progress = useProgressStore((s) => (slug ? s.records[slug] : undefined));

  if (!manifest) return null;

  const unlockedByDate = isExperienceUnlockedByDate(manifest.day);
  const isPlayable = manifest.status === 'ready';
  const dayLabel = String(manifest.day).padStart(2, '0');

  return (
    <div
      className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-md sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-24 sm:mx-0 sm:w-96"
      role="dialog"
      aria-label={t(`experiences.${manifest.slug}.title`)}
    >
      <div className="glass-panel overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/15">
        {/* Stylized procedural thumbnail */}
        <div
          className="relative flex h-36 items-center justify-center overflow-hidden"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${manifest.accentColor}66, #071926 78%)`,
          }}
        >
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black/35 ring-1 ring-white/25 backdrop-blur-sm"
            style={{ color: manifest.accentColor }}
          >
            <ExperienceIcon name={manifest.icon} className="h-9 w-9" />
          </div>

          <span className="absolute left-4 top-4 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200 backdrop-blur">
            {t('card.day', { day: dayLabel })}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('world.close')}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-slate-200">
              {unlockedByDate ? (
                <>
                  <Unlock className="h-3 w-3 text-emerald-300" />
                  {t('world.portal.unlocked')}
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3 text-amber-300" />
                  {t('world.portal.locked')}
                </>
              )}
            </span>

            {progress?.completed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                {t('card.completed')}
              </span>
            ) : !isPlayable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-amber-200">
                <Clock className="h-3 w-3" />
                {t('world.portal.unavailableDev')}
              </span>
            ) : null}
          </div>

          <h3 className="mt-3 font-display text-2xl font-semibold text-white">
            {t(`experiences.${manifest.slug}.title`)}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            {t(`experiences.${manifest.slug}.description`)}
          </p>

          <div className="mt-5 flex items-center gap-2">
            {isPlayable && unlockedByDate ? (
              <Link
                to={getPlayRouteForDay(manifest.day)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                {t('card.open')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <span
                  aria-disabled="true"
                  className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300"
                >
                  {t('world.portal.unavailableBtn')}
                </span>
                <Link
                  to={`/experience/${manifest.slug}`}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-amber-200 transition hover:bg-white/10"
                >
                  {t('world.portal.previewBlueprint')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
