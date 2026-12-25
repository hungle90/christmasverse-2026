import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, CheckCircle2, Eye } from 'lucide-react';
import type { ExperienceManifest } from '../sdk/types';
import { useProgressStore } from '../stores/useProgressStore';
import { ExperienceIcon } from './ExperienceIcon';

export function ExperienceCard({ experience }: { experience: ExperienceManifest }) {
  const { t } = useTranslation();
  const progress = useProgressStore((s) => s.records[experience.slug]);
  const dayLabel = String(experience.day).padStart(2, '0');

  return (
    <Link
      to={`/experience/${experience.slug}`}
      className="glass-card group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-amber-200/35 hover:shadow-xl hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-20 blur-2xl transition duration-300 group-hover:opacity-35"
        style={{ backgroundColor: experience.accentColor }}
        aria-hidden="true"
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/12 transition group-hover:scale-105"
              style={{ color: experience.accentColor }}
            >
              <ExperienceIcon name={experience.icon} className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {t('card.day', { day: dayLabel })}
              </p>
              <p className="text-xs font-medium capitalize text-teal-200/80">
                {t(`filters.${experience.category}`)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {progress?.completed ? (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-300/30"
                title={t('card.completed')}
              >
                <CheckCircle2 className="h-3 w-3" />
              </span>
            ) : progress?.visited ? (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 px-2 py-0.5 text-[11px] font-medium text-sky-200 ring-1 ring-sky-300/30"
                title={t('card.visited')}
              >
                <Eye className="h-3 w-3" />
              </span>
            ) : null}
          </div>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-white">
          {t(`experiences.${experience.slug}.title`)}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-300/90">
          {t(`experiences.${experience.slug}.description`)}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white/6 px-2.5 py-0.5 text-slate-300">
            {t(`difficulty.${experience.difficulty}`)}
          </span>
          {experience.supportsWebGPU && (
            <span className="rounded-full bg-teal-400/10 px-2 py-0.5 text-[11px] font-medium text-teal-200">
              {t('card.webgpu')}
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-amber-200 transition group-hover:translate-x-0.5 group-hover:text-amber-100">
          {t('card.open')}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
