import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Cpu,
  Database,
  Globe,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useProgressStore } from '../stores/useProgressStore';
import { playFestiveChime } from '../sdk/audio';
import type { GraphicsQuality, RendererPreference, SupportedLanguage } from '../sdk/types';

export function SettingsPage() {
  const { t } = useTranslation();
  const [notice, setNotice] = useState<string | null>(null);

  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const rendererPreference = useSettingsStore((s) => s.rendererPreference);
  const setRendererPreference = useSettingsStore((s) => s.setRendererPreference);
  const detectedBackend = useSettingsStore((s) => s.detectedBackend);
  const fallbackReason = useSettingsStore((s) => s.fallbackReason);
  const quality = useSettingsStore((s) => s.quality);
  const setQuality = useSettingsStore((s) => s.setQuality);
  const muted = useSettingsStore((s) => s.muted);
  const setMuted = useSettingsStore((s) => s.setMuted);
  const volume = useSettingsStore((s) => s.volume);
  const setVolume = useSettingsStore((s) => s.setVolume);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const records = useProgressStore((s) => s.records);
  const resetAllProgress = useProgressStore((s) => s.resetAll);

  const stats = useMemo(() => {
    const list = Object.values(records);
    return {
      visited: list.filter((r) => r.visited).length,
      completed: list.filter((r) => r.completed).length,
    };
  }, [records]);

  const showTempNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
          {t('settings.title')}
        </h1>
        <p className="mt-2 text-sm text-slate-300 sm:text-base">{t('settings.subtitle')}</p>
      </div>

      {notice && (
        <div
          role="status"
          className="mb-6 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
        >
          {notice}
        </div>
      )}

      <div className="space-y-5">
        {/* Language */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Globe className="mt-0.5 h-5 w-5 text-amber-300" />
              <div>
                <h2 className="text-base font-semibold text-white">
                  {t('settings.language.title')}
                </h2>
                <p className="text-sm text-slate-400">{t('settings.language.desc')}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {(['en', 'vi'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    language === lang
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'Tiếng Việt'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Renderer */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="flex items-start gap-3">
            <Cpu className="mt-0.5 h-5 w-5 text-teal-300" />
            <div className="flex-1">
              <h2 className="text-base font-semibold text-white">
                {t('settings.renderer.title')}
              </h2>
              <p className="text-sm text-slate-400">{t('settings.renderer.desc')}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(['auto', 'webgpu', 'webgl'] as RendererPreference[]).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setRendererPreference(pref)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      rendererPreference === pref
                        ? 'bg-teal-400 text-slate-950'
                        : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {t(`settings.renderer.${pref}`)}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 rounded-2xl bg-black/25 px-4 py-3 text-xs text-slate-300">
                <span>
                  {t('settings.renderer.detected')}:{' '}
                  <strong className="uppercase text-teal-200">{detectedBackend}</strong>
                </span>
                {fallbackReason && (
                  <span>
                    {t('settings.renderer.reason')}:{' '}
                    <code className="text-amber-200">{fallbackReason}</code>
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Quality & Reduced Motion */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 text-sky-300" />
            <div className="flex-1 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {t('settings.quality.title')}
                </h2>
                <p className="text-sm text-slate-400">{t('settings.quality.desc')}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(['low', 'medium', 'high'] as GraphicsQuality[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setQuality(level)}
                      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                        quality === level
                          ? 'bg-sky-400 text-slate-950'
                          : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {t(`settings.quality.${level}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {t('settings.motion.title')}
                  </h3>
                  <p className="text-xs text-slate-400">{t('settings.motion.desc')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    reducedMotion
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {reducedMotion
                    ? t('settings.motion.enabled')
                    : t('settings.motion.disabled')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Audio */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="flex items-start gap-3">
            {muted ? (
              <VolumeX className="mt-0.5 h-5 w-5 text-rose-300" />
            ) : (
              <Volume2 className="mt-0.5 h-5 w-5 text-emerald-300" />
            )}
            <div className="flex-1">
              <h2 className="text-base font-semibold text-white">{t('settings.audio.title')}</h2>
              <p className="text-sm text-slate-400">{t('settings.audio.desc')}</p>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setMuted(!muted)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    muted
                      ? 'bg-rose-400/20 text-rose-200 ring-1 ring-rose-300/35'
                      : 'bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/35'
                  }`}
                >
                  {muted ? t('settings.audio.unmute') : t('settings.audio.mute')}
                </button>

                <label className="flex flex-1 min-w-[180px] items-center gap-3 text-xs text-slate-300">
                  <span>{t('settings.audio.volume')}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                  <span className="w-9 text-right font-mono">{Math.round(volume * 100)}%</span>
                </label>

                <button
                  type="button"
                  onClick={() => playFestiveChime(volume, false)}
                  className="rounded-full border border-white/12 bg-white/5 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  {t('settings.audio.test')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Data */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 text-rose-300" />
            <div className="flex-1">
              <h2 className="text-base font-semibold text-white">{t('settings.data.title')}</h2>
              <p className="text-sm text-slate-400">{t('settings.data.desc')}</p>
              <p className="mt-2 text-sm font-medium text-amber-200">
                {t('settings.data.stats', stats)}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    showTempNotice(t('settings.data.resetDone'));
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-300/35 bg-rose-400/12 px-4 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-400/20"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t('settings.data.resetProgress')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetSettings();
                    showTempNotice(t('settings.data.resetDone'));
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  {t('settings.data.resetSettings')}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
