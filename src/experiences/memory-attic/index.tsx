import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

const MEMORY_SYMBOLS = ['🔔', '🎄', '⭐', '🎁', '🕯️', '🧦', '🍪', '❄️'];

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(): Card[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((symbol, idx) => ({
    id: idx,
    symbol,
    flipped: false,
    matched: false,
  }));
}

export default function MemoryAttic({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [cards, setCards] = useState<Card[]>(() => createDeck());
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  const startGame = () => {
    setCards(createDeck());
    setOpenIds([]);
    setMoves(0);
    setScore(0);
    setLocked(false);
    setPhase('playing');
  };

  const handleFlip = (cardId: number) => {
    if (phase !== 'playing' || locked) return;
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.flipped || target.matched) return;

    const nextCards = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    const nextOpen = [...openIds, cardId];
    setCards(nextCards);
    setOpenIds(nextOpen);
    sdk.playChime(523.25 + (cardId % 5) * 45, 0.12);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [idA, idB] = nextOpen;
      const a = nextCards.find((c) => c.id === idA)!;
      const b = nextCards.find((c) => c.id === idB)!;
      if (a.symbol === b.symbol) {
        const updated = nextCards.map((c) =>
          c.id === idA || c.id === idB ? { ...c, matched: true } : c,
        );
        setCards(updated);
        setOpenIds([]);
        const newScore = score + 100;
        setScore(newScore);
        sdk.playChime(783.99, 0.2);

        if (updated.every((c) => c.matched)) {
          const finalScore = Math.max(200, newScore + Math.max(0, 24 - moves) * 20);
          setScore(finalScore);
          setPhase('finished');
          sdk.markCompleted(finalScore);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === idA || c.id === idB ? { ...c, flipped: false } : c,
            ),
          );
          setOpenIds([]);
          setLocked(false);
        }, difficulty === 'hard' ? 420 : 680);
      }
    }
  };

  return (
    <ActionGameFrame
      day={15}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fbbf24"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${matchedPairs}/8 · ${moves}`}
      tutorialText={t('final.attic.tutorial')}
      resultSummary={t('final.attic.summary', { moves })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#2b1a12] to-[#140c08] p-4 sm:p-6">
        <div className="grid w-full max-w-md grid-cols-4 gap-3">
          {cards.map((card) => {
            const show = card.flipped || card.matched;
            return (
              <button
                key={card.id}
                type="button"
                aria-label={show ? card.symbol : `Card ${card.id + 1}`}
                onClick={() => handleFlip(card.id)}
                className={`flex aspect-square items-center justify-center rounded-2xl border text-3xl transition duration-200 ${
                  card.matched
                    ? 'border-emerald-300/60 bg-emerald-400/15 shadow-lg'
                    : show
                      ? 'border-amber-300 bg-amber-100/15'
                      : 'border-amber-200/20 bg-amber-950/60 hover:border-amber-300/50'
                }`}
              >
                {show ? card.symbol : '✦'}
              </button>
            );
          })}
        </div>
      </div>
    </ActionGameFrame>
  );
}
