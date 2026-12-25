import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Share2,
  Sparkles,
} from 'lucide-react';
import {
  CARD_PALETTES,
  CARD_TEMPLATES,
  createDefaultCardData,
  decodeCardFromQuery,
  encodeCardToQuery,
  getDefaultMessage,
  MAX_MESSAGE_LEN,
  MAX_NAME_LEN,
  sanitizeText,
  type CardDecorations,
  type CardPaletteId,
  type CardTemplateId,
  type GreetingCardData,
} from '../features/greeting-card/codec';
import { exportGreetingCardPng } from '../features/greeting-card/renderCardCanvas';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { SupportedLanguage } from '../sdk/types';

export function GreetingCardPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const appLang = useSettingsStore((s) => s.language);

  const initialCard = useMemo(() => {
    const decoded = decodeCardFromQuery(searchParams.get('card'));
    return decoded ?? createDefaultCardData(appLang);
  }, [searchParams, appLang]);

  const [card, setCard] = useState<GreetingCardData>(initialCard);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const tpl = CARD_TEMPLATES.find((x) => x.id === card.template) ?? CARD_TEMPLATES[0];
  const accent = CARD_PALETTES.find((p) => p.id === card.palette)?.hex ?? tpl.defaultAccent;

  const shareUrl = useMemo(() => {
    const encoded = encodeCardToQuery(card);
    return `${window.location.origin}/greeting-card?card=${encoded}`;
  }, [card]);

  const switchCardLang = (lang: SupportedLanguage) => {
    setCard((prev) => ({
      ...prev,
      language: lang,
      message: getDefaultMessage(lang, prev.recipient),
    }));
  };

  const toggleDecoration = (key: keyof CardDecorations) => {
    setCard((prev) => ({
      ...prev,
      decorations: { ...prev.decorations, [key]: !prev.decorations[key] },
    }));
  };

  const handleCopyGreeting = async () => {
    const fullText = `${card.message}\n\n— ${card.sender}`;
    try {
      await navigator.clipboard.writeText(fullText);
      flash(t('greeting.copiedGreeting'));
    } catch {
      flash(t('greeting.actionFailed'));
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Christmasverse 2026',
          text: card.message.slice(0, 120),
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy share link
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      flash(t('greeting.copiedLink'));
    } catch {
      flash(t('greeting.actionFailed'));
    }
  };

  const handleDownload = () => {
    const ok = exportGreetingCardPng(card);
    flash(ok ? t('greeting.downloaded') : t('greeting.actionFailed'));
  };

  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: `${((Math.sin(i * 41.2) * 10000) % 1 + 1) % 1 * 100}%`,
        top: `${((Math.sin(i * 87.9) * 10000) % 1 + 1) % 1 * 100}%`,
        size: 3 + (i % 4),
      })),
    [],
  );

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
            {t('greeting.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-300">{t('greeting.subtitle')}</p>
        </div>

        {toast && (
          <div
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-400/15 px-4 py-2 text-xs font-semibold text-emerald-200"
          >
            <Check className="h-3.5 w-3.5" />
            {toast}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.95fr]">
        {/* Live Preview */}
        <div className="flex flex-col gap-4">
          <div
            className="relative flex min-h-[400px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-center shadow-2xl sm:min-h-[460px] sm:p-12"
            style={{
              background: `linear-gradient(135deg, ${tpl.bgFrom}, ${tpl.bgVia}, ${tpl.bgTo})`,
            }}
          >
            {/* Aurora sheen */}
            {(card.template === 'aurora' || card.template === 'newyear') && (
              <div
                className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[130%] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
                style={{
                  background: `linear-gradient(90deg, #34d399, #38bdf8, ${accent})`,
                }}
              />
            )}

            {/* Bokeh */}
            {card.decorations.bokeh && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div
                  className="absolute left-[12%] top-[18%] h-24 w-24 rounded-full opacity-15 blur-xl"
                  style={{ backgroundColor: accent }}
                />
                <div
                  className="absolute bottom-[16%] right-[14%] h-28 w-28 rounded-full opacity-15 blur-xl"
                  style={{ backgroundColor: accent }}
                />
              </div>
            )}

            {/* Snowfall */}
            {card.decorations.snowfall && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {flakes.map((f, i) => (
                  <span
                    key={i}
                    className="absolute rounded-full bg-white/75"
                    style={{ left: f.left, top: f.top, width: f.size, height: f.size }}
                  />
                ))}
              </div>
            )}

            {/* Border */}
            {card.decorations.border && (
              <div
                className="pointer-events-none absolute inset-4 rounded-2xl border-2"
                style={{ borderColor: `${accent}77` }}
                aria-hidden="true"
              />
            )}

            <div className="relative z-10 max-w-xl">
              {card.decorations.stars && (
                <p className="mb-4 text-xl tracking-[0.5em]" style={{ color: accent }}>
                  ✦ ★ ✦
                </p>
              )}

              <p className="whitespace-pre-line break-words text-base leading-relaxed text-slate-50 sm:text-xl">
                {card.message}
              </p>

              {card.sender.trim() && (
                <p
                  className="mt-6 break-words font-display text-lg font-semibold italic sm:text-xl"
                  style={{ color: accent }}
                >
                  {card.language === 'vi' ? 'Thân gửi từ' : 'With warm wishes from'}{' '}
                  {card.sender}
                </p>
              )}

              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200/60">
                Christmasverse 2026 · 2027
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              <Download className="h-4 w-4" />
              {t('greeting.downloadPng')}
            </button>
            <button
              type="button"
              onClick={handleCopyGreeting}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/15"
            >
              <Copy className="h-4 w-4" />
              {t('greeting.copyGreeting')}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-teal-300/35 bg-teal-400/15 px-4 py-2.5 text-sm font-semibold text-teal-100 hover:bg-teal-400/25"
            >
              <Share2 className="h-4 w-4" />
              {t('greeting.share')}
            </button>
          </div>
        </div>

        {/* Customization Controls */}
        <section className="glass-panel space-y-5 rounded-3xl p-6">
          {/* Card Language */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('greeting.language')}
            </span>
            <div className="flex gap-1.5">
              {(['vi', 'en'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => switchCardLang(lang)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                    card.language === lang
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-200'
                  }`}
                >
                  {lang === 'vi' ? 'Tiếng Việt' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-300">
                {t('greeting.recipient')}
              </span>
              <input
                type="text"
                maxLength={MAX_NAME_LEN}
                value={card.recipient}
                onChange={(e) => {
                  const val = sanitizeText(e.target.value, MAX_NAME_LEN);
                  setCard((prev) => ({ ...prev, recipient: val }));
                }}
                className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-300">
                {t('greeting.sender')}
              </span>
              <input
                type="text"
                maxLength={MAX_NAME_LEN}
                value={card.sender}
                onChange={(e) => {
                  const val = sanitizeText(e.target.value, MAX_NAME_LEN);
                  setCard((prev) => ({ ...prev, sender: val }));
                }}
                className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                {t('greeting.message')}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCard((prev) => ({
                    ...prev,
                    message: getDefaultMessage(prev.language, prev.recipient),
                  }))
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-200 hover:underline"
              >
                <Sparkles className="h-3 w-3" />
                {t('greeting.useDefault')}
              </button>
            </div>
            <textarea
              rows={5}
              maxLength={MAX_MESSAGE_LEN}
              value={card.message}
              onChange={(e) =>
                setCard((prev) => ({
                  ...prev,
                  message: sanitizeText(e.target.value, MAX_MESSAGE_LEN),
                }))
              }
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
            />
          </label>

          {/* Templates */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('greeting.template')}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CARD_TEMPLATES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCard((prev) => ({ ...prev, template: item.id as CardTemplateId }))}
                  className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    card.template === item.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t(`greeting.templates.${item.id}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Palette */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('greeting.palette')}
            </p>
            <div className="flex gap-2">
              {CARD_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCard((prev) => ({ ...prev, palette: p.id as CardPaletteId }))}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    card.palette === p.id ? 'scale-110 border-white' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: p.hex }}
                  aria-label={p.id}
                />
              ))}
            </div>
          </div>

          {/* Decorations */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('greeting.decorations')}
            </p>
            <div className="flex flex-wrap gap-2">
              {(['snowfall', 'stars', 'border', 'bokeh'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleDecoration(key)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    card.decorations[key]
                      ? 'bg-teal-400 text-slate-950'
                      : 'border border-white/12 bg-white/5 text-slate-300'
                  }`}
                >
                  {t(`greeting.decor.${key}`)}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
