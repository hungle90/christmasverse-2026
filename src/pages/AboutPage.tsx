import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { localizePath } from '../i18n/routing';

export function AboutPage() {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <Link
        to={localizePath('/', language)}
        className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('studio.backToVillage')}
      </Link>

      <div className="glass-panel rounded-3xl p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200">
          <Sparkles className="h-3.5 w-3.5" />
          Christmasverse 2026
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-white">
          {t('homepageNs.title')}
        </h1>
        <p className="mt-2 font-display text-xl text-amber-200">
          {t('homepageNs.subtitle')}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {t('homepageNs.metaDescription')}
        </p>
      </div>
    </div>
  );
}
