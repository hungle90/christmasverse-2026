import { useTranslation } from 'react-i18next';
import { FastForward, Sparkles } from 'lucide-react';

export function IntroOverlay({
  visible,
  onSkip,
}: {
  visible: boolean;
  onSkip: () => void;
}) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#04101a]/55 via-transparent to-[#04101a]/70 px-6 py-12 text-center backdrop-blur-[1px]"
      role="dialog"
      aria-label={t('world.introTitle')}
    >
      <div className="flex w-full max-w-6xl items-center justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-100 backdrop-blur-md transition hover:bg-black/65"
        >
          {t('world.skipIntro')}
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="max-w-3xl animate-fade-in">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-black/35 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          Christmasverse 2026
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-6xl">
          {t('world.introTitle')}
        </h1>
        <p className="mt-3 font-display text-2xl font-medium text-amber-200 drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] sm:text-3xl">
          {t('world.introSubtitle')}
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full bg-amber-400 px-7 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-300"
        >
          {t('world.enterVillage')}
        </button>
      </div>
    </div>
  );
}
