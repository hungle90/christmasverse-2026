import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GitFork } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import { ActionGameFrame, type ActionDifficulty, type ActionPhase } from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface Train {
  id: number;
  target: 0 | 1 | 2;
  progress: number;
  color: string;
}

const LANE_COLORS = ['#ef4444', '#38bdf8', '#34d399'];

export default function PolarExpressSwitch({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [activeSwitch, setActiveSwitch] = useState<0 | 1 | 2>(1);
  const [trains, setTrains] = useState<Train[]>([]);

  const idRef = useRef(1);
  const switchRef = useRef<0 | 1 | 2>(1);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  switchRef.current = activeSwitch;

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = difficulty === 'easy' ? 0.24 : difficulty === 'normal' ? 0.34 : 0.46;
    const spawnMs = difficulty === 'easy' ? 2300 : difficulty === 'normal' ? 1700 : 1250;

    const tick = window.setInterval(() => {
      setTrains((prev) => {
        const next: Train[] = [];
        for (const tr of prev) {
          const p = tr.progress + speed * 0.08;
          if (p >= 1) {
            if (switchRef.current === tr.target) {
              scoreRef.current += 100;
              setScore(scoreRef.current);
              sdk?.playChime(783.99, 0.16);
            } else {
              livesRef.current -= 1;
              setLives(livesRef.current);
              if (livesRef.current <= 0) {
                setPhase('finished');
                sdk?.markCompleted(scoreRef.current);
              }
            }
          } else {
            next.push({ ...tr, progress: p });
          }
        }
        return next;
      });
    }, 80);

    const spawner = window.setInterval(() => {
      const target = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      setTrains((prev) => [
        ...prev,
        { id: idRef.current++, target, progress: 0, color: LANE_COLORS[target] },
      ]);
    }, spawnMs);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(spawner);
    };
  }, [phase, difficulty, sdk]);

  if (!sdk) return null;

  const startGame = () => {
    scoreRef.current = 0;
    livesRef.current = 3;
    setScore(0);
    setLives(3);
    setTrains([]);
    setActiveSwitch(1);
    setPhase('playing');
  };

  return (
    <ActionGameFrame
      day={11}
      title={t(`experiences.${slug}.title`)}
      accentColor="#60a5fa"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`♥${lives}`}
      tutorialText={t('extra.express.tutorial')}
      resultSummary={t('extra.express.summary', { score })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col items-center justify-center gap-6 bg-gradient-to-b from-[#07172a] to-[#0d2844] p-6">
        <div className="relative h-48 w-full max-w-xl rounded-3xl border border-white/10 bg-black/25 p-4">
          {trains.map((tr) => (
            <div
              key={tr.id}
              className="absolute top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-xs font-bold text-slate-950 shadow-lg transition-all"
              style={{
                left: `${Math.min(88, tr.progress * 88)}%`,
                backgroundColor: tr.color,
              }}
            >
              🚂
            </div>
          ))}
          <div className="absolute right-3 inset-y-4 flex flex-col justify-between">
            {[0, 1, 2].map((lane) => (
              <span
                key={lane}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-slate-950"
                style={{
                  backgroundColor: LANE_COLORS[lane],
                  outline: activeSwitch === lane ? '3px solid #fde047' : 'none',
                }}
              >
                {lane + 1}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          {([0, 1, 2] as const).map((lane) => (
            <button
              key={lane}
              type="button"
              onClick={() => setActiveSwitch(lane)}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                activeSwitch === lane
                  ? 'ring-2 ring-amber-300 text-slate-950'
                  : 'border border-white/15 bg-white/8 text-white'
              }`}
              style={activeSwitch === lane ? { backgroundColor: LANE_COLORS[lane] } : undefined}
            >
              <GitFork className="h-4 w-4" />
              {t('extra.express.track', { num: lane + 1 })}
            </button>
          ))}
        </div>
      </div>
    </ActionGameFrame>
  );
}
