import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import { ActionGameFrame, type ActionDifficulty, type ActionPhase } from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

type ToyCategory = 'plush' | 'music' | 'magic';

const TOYS: Array<{ emoji: string; category: ToyCategory }> = [
  { emoji: '🧸', category: 'plush' },
  { emoji: '🐰', category: 'plush' },
  { emoji: '🔔', category: 'music' },
  { emoji: '🎺', category: 'music' },
  { emoji: '⭐', category: 'magic' },
  { emoji: '❄️', category: 'magic' },
];

export default function ElvenWorkshopSort({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [current, setCurrent] = useState(TOYS[0]);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          setPhase('finished');
          sdk?.markCompleted(score);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, score, sdk]);

  if (!sdk) return null;

  const startGame = () => {
    setScore(0);
    setTimeLeft(difficulty === 'easy' ? 60 : difficulty === 'normal' ? 45 : 35);
    setCurrent(TOYS[Math.floor(Math.random() * TOYS.length)]);
    setPhase('playing');
  };

  const sortInto = (category: ToyCategory) => {
    if (phase !== 'playing') return;
    if (current.category === category) {
      setScore((s) => s + 50);
      sdk.playChime(783.99, 0.14);
    } else {
      setScore((s) => Math.max(0, s - 20));
    }
    setCurrent(TOYS[Math.floor(Math.random() * TOYS.length)]);
  };

  return (
    <ActionGameFrame
      day={19}
      title={t(`experiences.${slug}.title`)}
      accentColor="#f43f5e"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${timeLeft}s`}
      tutorialText={t('extra.sort.tutorial')}
      resultSummary={t('extra.sort.summary', { score })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col items-center justify-center gap-8 bg-gradient-to-b from-[#2a1019] to-[#0f172a] p-6">
        <div className="flex h-36 w-36 items-center justify-center rounded-3xl border border-amber-300/35 bg-white/8 text-7xl shadow-2xl">
          {current.emoji}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {(['plush', 'music', 'magic'] as ToyCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => sortInto(cat)}
              className="rounded-2xl border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-400 hover:text-slate-950"
            >
              {t(`extra.sort.crates.${cat}`)}
            </button>
          ))}
        </div>
      </div>
    </ActionGameFrame>
  );
}
