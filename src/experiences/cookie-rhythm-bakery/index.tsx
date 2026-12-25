import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import { ActionGameFrame, type ActionDifficulty, type ActionPhase } from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface CookieNote {
  id: number;
  lane: 0 | 1 | 2;
  y: number; // 0..100
}

const LANE_COLORS = ['#fb923c', '#f472b6', '#fcd34d'];

export default function CookieRhythmBakery({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [notes, setNotes] = useState<CookieNote[]>([]);
  const idRef = useRef(1);
  const scoreRef = useRef(0);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = difficulty === 'easy' ? 2.4 : difficulty === 'normal' ? 3.5 : 4.8;
    const spawnMs = difficulty === 'easy' ? 950 : difficulty === 'normal' ? 720 : 540;

    const tick = window.setInterval(() => {
      setNotes((prev) =>
        prev.map((n) => ({ ...n, y: n.y + speed })).filter((n) => n.y < 105),
      );
    }, 40);

    const spawner = window.setInterval(() => {
      setNotes((prev) => [
        ...prev,
        { id: idRef.current++, lane: Math.floor(Math.random() * 3) as 0 | 1 | 2, y: 0 },
      ]);
    }, spawnMs);

    const timer = window.setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          setPhase('finished');
          sdk?.markCompleted(scoreRef.current);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(spawner);
      window.clearInterval(timer);
    };
  }, [phase, difficulty, sdk]);

  if (!sdk) return null;

  const startGame = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(45);
    setNotes([]);
    setPhase('playing');
  };

  const hitLane = (lane: 0 | 1 | 2) => {
    if (phase !== 'playing') return;
    const idx = notes.findIndex((n) => n.lane === lane && n.y >= 66 && n.y <= 98);
    if (idx >= 0) {
      setNotes((prev) => prev.filter((_, i) => i !== idx));
      scoreRef.current += 50;
      setScore(scoreRef.current);
      sdk.playChime(523.25 + lane * 130, 0.14);
    }
  };

  return (
    <ActionGameFrame
      day={12}
      title={t(`experiences.${slug}.title`)}
      accentColor="#f59e0b"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${timeLeft}s`}
      tutorialText={t('extra.cookie.tutorial')}
      resultSummary={t('extra.cookie.summary', { score })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#2c180f] to-[#120b07] p-4">
        <div className="relative grid h-96 w-full max-w-md grid-cols-3 gap-2 overflow-hidden rounded-3xl border border-amber-300/20 bg-black/35 p-2">
          {[0, 1, 2].map((lane) => (
            <div key={lane} className="relative h-full rounded-2xl bg-white/5">
              {notes
                .filter((n) => n.lane === lane)
                .map((n) => (
                  <div
                    key={n.id}
                    className="absolute left-1/2 -translate-x-1/2 text-3xl"
                    style={{ top: `${n.y}%` }}
                  >
                    🍪
                  </div>
                ))}
              <button
                type="button"
                onPointerDown={() => hitLane(lane as 0 | 1 | 2)}
                className="absolute inset-x-1 bottom-2 rounded-xl py-3 text-xs font-bold text-slate-950 shadow active:scale-95"
                style={{ backgroundColor: LANE_COLORS[lane] }}
              >
                {lane + 1}
              </button>
            </div>
          ))}
        </div>
      </div>
    </ActionGameFrame>
  );
}
