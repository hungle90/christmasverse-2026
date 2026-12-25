import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Coins, Gift, ShoppingBag } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import { ActionGameFrame, type ActionDifficulty, type ActionPhase } from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface ShopItem {
  id: string;
  emoji: string;
  price: number;
  stall: string;
}

const CATALOG: ShopItem[] = [
  { id: 'scarf', emoji: '🧣', price: 25, stall: 'wool' },
  { id: 'mug', emoji: '☕', price: 20, stall: 'bakery' },
  { id: 'bear', emoji: '🧸', price: 35, stall: 'toys' },
  { id: 'cookie', emoji: '🍪', price: 15, stall: 'bakery' },
  { id: 'star', emoji: '⭐', price: 30, stall: 'toys' },
  { id: 'gloves', emoji: '🧤', price: 20, stall: 'wool' },
];

const SHOP_LIST = ['scarf', 'bear', 'cookie', 'star'];

export default function ChristmasMarketQuest({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [coins, setCoins] = useState(140);
  const [bag, setBag] = useState<string[]>([]);
  const [wrapped, setWrapped] = useState<string[]>([]);
  const [paperColor, setPaperColor] = useState('#ef4444');

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const score = wrapped.length * 100 + bag.length * 25;

  const startGame = () => {
    setCoins(difficulty === 'easy' ? 180 : difficulty === 'normal' ? 140 : 115);
    setBag([]);
    setWrapped([]);
    setPhase('playing');
  };

  const buyItem = (item: ShopItem) => {
    if (bag.includes(item.id) || coins < item.price) return;
    setCoins((c) => c - item.price);
    setBag((b) => [...b, item.id]);
    sdk.playChime(587.33, 0.14);
  };

  const wrapItem = (id: string) => {
    if (wrapped.includes(id)) return;
    const next = [...wrapped, id];
    setWrapped(next);
    sdk.playChime(783.99, 0.2);

    if (SHOP_LIST.every((req) => next.includes(req))) {
      const finalScore = next.length * 100 + coins;
      setPhase('finished');
      sdk.markCompleted(finalScore);
    }
  };

  return (
    <ActionGameFrame
      day={22}
      title={t(`experiences.${slug}.title`)}
      accentColor="#f472b6"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`🪙 ${coins}`}
      tutorialText={t('final.market.tutorial')}
      resultSummary={t('final.market.summary', { coins })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <div className="flex h-full flex-col gap-5 overflow-y-auto bg-gradient-to-b from-[#1f1021] to-[#0c1424] p-4 sm:p-6">
        {/* Shopping List */}
        <div className="glass-panel mx-auto w-full max-w-4xl rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-amber-200">
              <ShoppingBag className="h-4 w-4" />
              {t('final.market.listTitle')}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-semibold text-amber-200">
              <Coins className="h-3.5 w-3.5" />
              {coins} {t('final.market.virtualCoins')}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SHOP_LIST.map((reqId) => {
              const item = CATALOG.find((i) => i.id === reqId)!;
              const isWrapped = wrapped.includes(reqId);
              const inBag = bag.includes(reqId);
              return (
                <span
                  key={reqId}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    isWrapped
                      ? 'bg-emerald-400/20 text-emerald-200 line-through'
                      : inBag
                        ? 'bg-amber-400/20 text-amber-100'
                        : 'bg-white/8 text-slate-200'
                  }`}
                >
                  {item.emoji} {t(`final.market.items.${reqId}`)}
                  {isWrapped && <Check className="h-3 w-3" />}
                </span>
              );
            })}
          </div>
        </div>

        {/* Stalls */}
        <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3">
          {CATALOG.map((item) => {
            const owned = bag.includes(item.id);
            const isWrapped = wrapped.includes(item.id);
            return (
              <div key={item.id} className="glass-card flex flex-col items-center rounded-2xl p-4 text-center">
                <span className="text-4xl">{item.emoji}</span>
                <p className="mt-2 text-sm font-semibold text-white">
                  {t(`final.market.items.${item.id}`)}
                </p>
                <p className="text-xs text-amber-200">🪙 {item.price}</p>
                {!owned ? (
                  <button
                    type="button"
                    disabled={coins < item.price}
                    onClick={() => buyItem(item)}
                    className="mt-3 w-full rounded-full bg-amber-400 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40"
                  >
                    {t('final.market.buy')}
                  </button>
                ) : !isWrapped ? (
                  <button
                    type="button"
                    onClick={() => wrapItem(item.id)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold text-slate-950"
                    style={{ backgroundColor: paperColor }}
                  >
                    <Gift className="h-3.5 w-3.5" />
                    {t('final.market.wrap')}
                  </button>
                ) : (
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    {t('final.market.wrapped')}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Wrapping paper selector */}
        <div className="mx-auto flex items-center gap-2 text-xs text-slate-300">
          <span>{t('final.market.paper')}</span>
          {['#ef4444', '#34d399', '#38bdf8', '#f472b6', '#fcd34d'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setPaperColor(c)}
              className={`h-6 w-6 rounded-full border-2 ${paperColor === c ? 'border-white' : 'border-white/20'}`}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
        </div>
      </div>
    </ActionGameFrame>
  );
}
