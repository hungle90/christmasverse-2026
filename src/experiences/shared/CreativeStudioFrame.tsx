import { useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Camera,
  Check,
  RotateCcw,
  Save,
  Share2,
} from 'lucide-react';

export function exportCanvasToPng(
  containerRef: RefObject<HTMLDivElement | null>,
  filename: string,
): boolean {
  const canvas = containerRef.current?.querySelector('canvas');
  if (!canvas) return false;
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}

export function CreativeStudioFrame({
  day,
  title,
  accentColor,
  canvasContainerRef,
  exportFilename,
  toolbar,
  children,
  onSave,
  onReset,
}: {
  day: number;
  title: string;
  accentColor: string;
  canvasContainerRef: RefObject<HTMLDivElement | null>;
  exportFilename: string;
  toolbar: ReactNode;
  children: ReactNode;
  onSave: () => void;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  };

  const handleSave = () => {
    onSave();
    flash(t('studio.savedToast'));
  };

  const handleExport = () => {
    const ok = exportCanvasToPng(canvasContainerRef, exportFilename);
    flash(ok ? t('studio.exportedToast') : t('studio.exportFailed'));
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash(t('studio.copiedToast'));
    } catch {
      flash(t('studio.exportFailed'));
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-4rem)] min-h-[600px] w-full flex-col overflow-hidden bg-[#051019] lg:flex-row">
      {/* Main 3D Stage */}
      <div className="relative flex-1 min-h-[380px]">
        <div ref={canvasContainerRef} className="h-full w-full touch-none">
          {children}
        </div>

        {/* Floating Top Bar */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2 sm:inset-x-5 sm:top-4">
          <div className="pointer-events-auto flex items-center gap-2">
            <Link
              to="/"
              className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('studio.backToVillage')}
            </Link>
            <div className="glass-panel hidden items-center gap-2 rounded-full px-3.5 py-1.5 sm:flex">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                {t('card.day', { day: String(day).padStart(2, '0') })}
              </span>
              <span className="font-display text-sm font-semibold text-white">{title}</span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow transition hover:bg-amber-300"
            >
              <Save className="h-3.5 w-3.5" />
              {t('studio.save')}
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-teal-200 transition hover:bg-white/15"
            >
              <Camera className="h-3.5 w-3.5" />
              PNG
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label={t('studio.share')}
              className="glass-panel inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/15"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onReset();
                flash(t('studio.resetToast'));
              }}
              aria-label={t('studio.reset')}
              className="glass-panel inline-flex h-8 w-8 items-center justify-center rounded-full text-rose-200 transition hover:bg-rose-400/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className="pointer-events-none absolute left-1/2 top-16 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-emerald-300/40 bg-slate-950/90 px-4 py-1.5 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur"
          >
            <Check className="h-3.5 w-3.5" />
            {toast}
          </div>
        )}
      </div>

      {/* Responsive Side / Bottom Control Panel */}
      <aside className="glass-panel z-10 flex max-h-[42vh] w-full flex-col overflow-y-auto border-t border-white/10 p-4 lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
        <div className="mb-3 flex items-center gap-2 lg:hidden">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <h1 className="font-display text-base font-semibold text-white">{title}</h1>
        </div>
        {toolbar}
      </aside>
    </div>
  );
}
