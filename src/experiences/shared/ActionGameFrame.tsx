import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Pause, Play, RotateCcw, Trophy } from 'lucide-react';

export type ActionDifficulty = 'easy' | 'normal' | 'hard';
export type ActionPhase = 'tutorial' | 'playing' | 'paused' | 'finished';

export function ActionGameFrame({
  day,
  title,
  accentColor,
  phase,
  difficulty,
  showDifficulty = true,
  score,
  bestScore,
  extraStat,
  tutorialText,
  resultSummary,
  onDifficultyChange,
  onStart,
  onTogglePause,
  onRestart,
  children,
}: {
  day: number;
  title: string;
  accentColor: string;
  phase: ActionPhase;
  difficulty: ActionDifficulty;
  showDifficulty?: boolean;
  score: number;
  bestScore: number | null;
  extraStat?: string;
  tutorialText: string;
  resultSummary?: string;
  onDifficultyChange: (d: ActionDifficulty) => void;
  onStart: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <div className="relative flex h-[calc(100vh-4rem)] min-h-[600px] w-full flex-col overflow-hidden bg-[#051019]">
      {/* HUD Top Bar */}
      <header className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#05111c]/85 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('studio.backToVillage')}
          </Link>
          <span
            className="hidden h-2.5 w-2.5 rounded-full sm:inline-block"
            style={{ backgroundColor: accentColor }}
          />
          <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
            {t('card.day', { day: String(day).padStart(2, '0') })}
          </span>
          <h1 className="font-display text-sm font-semibold text-white sm:text-base">{title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
            <Trophy className="h-3.5 w-3.5" />
            <span>{score}</span>
            {bestScore !== null && (
              <span className="text-[10px] text-amber-100/75">/ {bestScore}</span>
            )}
          </div>
          {extraStat && (
            <span className="rounded-full bg-white/8 px-3 py-1 font-mono text-xs text-teal-200">
              {extraStat}
            </span>
          )}
          {phase === 'playing' || phase === 'paused' ? (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={phase === 'paused' ? t('action.resume') : t('action.pause')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
            >
              {phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRestart}
            aria-label={t('action.restart')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <div className="relative flex-1 overflow-hidden">
        {children}

        {/* Tutorial / Start Overlay */}
        {phase === 'tutorial' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040f1a]/80 p-4 backdrop-blur-sm">
            <div className="glass-panel w-full max-w-md rounded-3xl p-7 text-center shadow-2xl">
              <span
                className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-950"
                style={{ backgroundColor: accentColor }}
              >
                {t('card.day', { day: String(day).padStart(2, '0') })}
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-white">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{tutorialText}</p>

              {showDifficulty && (
                <div className="mt-5 flex justify-center gap-2">
                  {(['easy', 'normal', 'hard'] as ActionDifficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onDifficultyChange(d)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase transition ${
                        difficulty === d
                          ? 'bg-amber-400 text-slate-950'
                          : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {t(`action.difficulty.${d}`)}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={onStart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-400 px-8 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                <Play className="h-4 w-4" />
                {t('action.start')}
              </button>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {phase === 'paused' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040f1a]/70 p-4 backdrop-blur-sm">
            <div className="glass-panel w-full max-w-sm rounded-3xl p-7 text-center shadow-2xl">
              <h2 className="font-display text-2xl font-semibold text-white">
                {t('action.pausedTitle')}
              </h2>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-slate-950"
                >
                  <Play className="h-4 w-4" />
                  {t('action.resume')}
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t('action.restart')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Finish Overlay */}
        {phase === 'finished' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040f1a]/82 p-4 backdrop-blur-sm">
            <div className="glass-panel w-full max-w-md rounded-3xl p-7 text-center shadow-2xl">
              <Trophy className="mx-auto h-10 w-10 text-amber-300" />
              <h2 className="mt-3 font-display text-3xl font-semibold text-white">
                {t('action.completeTitle')}
              </h2>
              <p className="mt-2 font-mono text-2xl font-bold text-amber-200">{score}</p>
              {resultSummary && (
                <p className="mt-2 text-sm text-slate-300">{resultSummary}</p>
              )}
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t('action.playAgain')}
                </button>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('studio.backToVillage')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
