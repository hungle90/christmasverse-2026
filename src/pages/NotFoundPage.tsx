import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Snowflake } from 'lucide-react';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="glass-panel w-full rounded-3xl p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-200 ring-1 ring-sky-300/30">
          <Snowflake className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          {t('notFound.code')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">
          {t('notFound.title')}
        </h1>
        <p className="mt-3 text-sm text-slate-300">{t('notFound.body')}</p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('notFound.cta')}
        </Link>
      </div>
    </div>
  );
}
