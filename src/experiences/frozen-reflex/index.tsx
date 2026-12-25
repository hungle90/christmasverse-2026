import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

const TILE_FREQS = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880];
const TILE_COLORS = [
  '#38bdf8', '#22d3ee', '#34d399',
  '#818cf8', '#a78bfa', '#f472b6',
  '#fbbf24', '#fb923c', '#2dd4bf',
];

export default function FrozenReflex({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [lives, setLives] = useState(3);
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [showingSeq, setShowingSeq] = useState(false);

  const seqRef = useRef<number[]>([]);
  const inputIdxRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    sdk?.markVisited();
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playSequence = useCallback(
    (seq: number[], diff: ActionDifficulty) => {
      clearTimers();
      setShowingSeq(true);
      const speedMs = Math.max(
        260,
        (diff === 'easy' ? 680 : diff === 'normal' ? 520 : 390) - seq.length * 18,
      );

      seq.forEach((tileIdx, i) => {
        const t1 = window.setTimeout(() => {
          setActiveTile(tileIdx);
          sdk?.playChime(TILE_FREQS[tileIdx], 0.18);
        }, 350 + i * speedMs);
        const t2 = window.setTimeout(() => {
          setActiveTile(null);
        }, 350 + i * speedMs + speedMs * 0.6);
        timersRef.current.push(t1, t2);
      });

      const done = window.setTimeout(() => {
        setShowingSeq(false);
        inputIdxRef.current = 0;
      }, 350 + seq.length * speedMs + 120);
      timersRef.current.push(done);
    },
    [sdk],
  );

  const startGame = () => {
    clearTimers();
    const first = Math.floor(Math.random() * 9);
    seqRef.current = [first];
    inputIdxRef.current = 0;
    setScore(0);
    setRound(1);
    setLives(difficulty === 'easy' ? 4 : difficulty === 'normal' ? 3 : 2);
    setPhase('playing');
    playSequence([first], difficulty);
  };

  if (!sdk) return null;

  const handleTileTap = (idx: number) => {
    if (phase !== 'playing' || showingSeq) return;
    setActiveTile(idx);
    sdk.playChime(TILE_FREQS[idx], 0.14);
    const t0 = window.setTimeout(() => setActiveTile(null), 160);
    timersRef.current.push(t0);

    if (seqRef.current[inputIdxRef.current] === idx) {
      inputIdxRef.current += 1;
      if (inputIdxRef.current >= seqRef.current.length) {
        const nextScore = score + seqRef.current.length * 25;
        setScore(nextScore);
        setRound((r) => r + 1);
        const nextTile = Math.floor(Math.random() * 9);
        const nextSeq = [...seqRef.current, nextTile];
        seqRef.current = nextSeq;
        const tNext = window.setTimeout(() => playSequence(nextSeq, difficulty), 550);
        timersRef.current.push(tNext);
      }
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        clearTimers();
        setPhase('finished');
        sdk.markCompleted(score);
      } else {
        const tReplay = window.setTimeout(() => playSequence(seqRef.current, difficulty), 550);
        timersRef.current.push(tReplay);
      }
    }
  };

  return (
    <ActionGameFrame
      day={14}
      title={t(`experiences.${slug}.title`)}
      accentColor="#67e8f9"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`R${round} · ♥${lives}`}
      tutorialText={t('action.reflex.tutorial')}
      resultSummary={t('action.reflex.summary', { round })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#061829] to-[#0a2a42] p-6">
        <p className="mb-5 text-sm font-semibold text-cyan-200">
          {showingSeq ? t('action.reflex.watch') : t('action.reflex.yourTurn')}
        </p>

        <div className="grid w-full max-w-sm grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 9 }, (_, idx) => {
            const lit = activeTile === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Ice tile ${idx + 1}`}
                disabled={showingSeq || phase !== 'playing'}
                onClick={() => handleTileTap(idx)}
                className="aspect-square rounded-2xl border transition duration-100 active:scale-95"
                style={{
                  backgroundColor: lit ? TILE_COLORS[idx] : 'rgba(186, 230, 253, 0.12)',
                  borderColor: lit ? '#ffffff' : 'rgba(186, 230, 253, 0.3)',
                  boxShadow: lit ? `0 0 28px ${TILE_COLORS[idx]}` : 'none',
                }}
              />
            );
          })}
        </div>
      </div>
    </ActionGameFrame>
  );
}
