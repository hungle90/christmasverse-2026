import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface Chimney {
  x: number;
  w: number;
  delivered: boolean;
}

interface GiftDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function PresentAirdrop({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [delivered, setDelivered] = useState(0);
  const [dropped, setDropped] = useState(0);
  const [wind, setWind] = useState(18);
  const [timeLeft, setTimeLeft] = useState(60);

  const keysRef = useRef<Set<string>>(new Set());
  const phaseRef = useRef<ActionPhase>('tutorial');
  const scoreRef = useRef(0);
  const timeRef = useRef(60);
  const windRef = useRef(18);
  const sleighRef = useRef({ x: 140, y: 110 });
  const giftsRef = useRef<GiftDrop[]>([]);
  const chimneysRef = useRef<Chimney[]>([]);

  phaseRef.current = phase;

  const spawnChimneys = () => {
    const list: Chimney[] = [];
    for (let i = 0; i < 6; i += 1) {
      list.push({ x: 340 + i * 240, w: 54, delivered: false });
    }
    chimneysRef.current = list;
  };

  const dropGift = () => {
    if (phaseRef.current !== 'playing') return;
    giftsRef.current.push({
      x: sleighRef.current.x,
      y: sleighRef.current.y + 18,
      vx: windRef.current * 1.4,
      vy: 40,
    });
    setDropped((d) => d + 1);
    sdk?.playChime(523.25, 0.14);
  };

  useEffect(() => {
    sdk?.markVisited();
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        dropGift();
      }
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGame = () => {
    spawnChimneys();
    giftsRef.current = [];
    sleighRef.current = { x: 150, y: 110 };
    scoreRef.current = 0;
    timeRef.current = 60;
    windRef.current = difficulty === 'easy' ? 8 : difficulty === 'normal' ? 20 : 38;
    setWind(windRef.current);
    setScore(0);
    setDelivered(0);
    setDropped(0);
    setTimeLeft(60);
    setPhase('playing');
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        // Starlit sky
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#04101d');
        grad.addColorStop(1, '#15324c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const groundY = h - 72;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, groundY, w, 72);

        const scrollSpeed = difficulty === 'easy' ? 115 : difficulty === 'normal' ? 150 : 195;

        if (phaseRef.current === 'playing') {
          timeRef.current = Math.max(0, timeRef.current - dt);
          setTimeLeft(Math.ceil(timeRef.current));

          const keys = keysRef.current;
          const dy =
            ((keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) -
              (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0)) *
            210;
          sleighRef.current.y = Math.max(55, Math.min(groundY - 120, sleighRef.current.y + dy * dt));

          for (const ch of chimneysRef.current) {
            ch.x -= scrollSpeed * dt;
            if (ch.x < -80) {
              ch.x = w + 160 + Math.random() * 140;
              ch.delivered = false;
            }
          }

          const nextGifts: GiftDrop[] = [];
          for (const g of giftsRef.current) {
            g.vy += 320 * dt;
            g.x += (g.vx - scrollSpeed * 0.25) * dt;
            g.y += g.vy * dt;

            let hit = false;
            if (g.y >= groundY - 38) {
              for (const ch of chimneysRef.current) {
                if (!ch.delivered && g.x > ch.x - 10 && g.x < ch.x + ch.w + 10) {
                  ch.delivered = true;
                  hit = true;
                  scoreRef.current += 100;
                  setScore(scoreRef.current);
                  setDelivered((d) => d + 1);
                  sdk?.playChime(783.99, 0.2);
                  break;
                }
              }
            }
            if (!hit && g.y < groundY) {
              nextGifts.push(g);
            }
          }
          giftsRef.current = nextGifts;

          if (timeRef.current <= 0) {
            setPhase('finished');
            sdk?.markCompleted(scoreRef.current);
          }
        }

        // Draw houses & chimneys
        for (const ch of chimneysRef.current) {
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(ch.x - 26, groundY - 28, ch.w + 52, 28);
          ctx.fillStyle = ch.delivered ? '#10b981' : '#dc2626';
          ctx.fillRect(ch.x, groundY - 56, ch.w, 32);
          ctx.fillStyle = '#fcd34d';
          ctx.fillRect(ch.x - 6, groundY - 62, ch.w + 12, 8);
        }

        // Draw falling gifts
        for (const g of giftsRef.current) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(g.x - 11, g.y - 11, 22, 22);
          ctx.fillStyle = '#fcd34d';
          ctx.fillRect(g.x - 3, g.y - 11, 6, 22);
        }

        // Draw sleigh
        const s = sleighRef.current;
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(s.x - 28, s.y - 12, 56, 24);
        ctx.fillStyle = '#fcd34d';
        ctx.fillRect(s.x - 32, s.y + 12, 64, 5);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [difficulty, sdk]);

  if (!sdk) return null;

  const accuracy = dropped > 0 ? Math.round((delivered / dropped) * 100) : 100;

  return (
    <ActionGameFrame
      day={16}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fcd34d"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${timeLeft}s · ${wind > 0 ? '→' : '←'}${Math.abs(wind)} · ${accuracy}%`}
      tutorialText={t('action.airdrop.tutorial')}
      resultSummary={t('action.airdrop.summary', { delivered, accuracy })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <canvas ref={canvasRef} onPointerDown={dropGift} className="h-full w-full touch-none" />

      {phase === 'playing' && (
        <button
          type="button"
          onClick={dropGift}
          className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl hover:bg-amber-300"
        >
          <Gift className="h-4 w-4" />
          {t('action.airdrop.drop')}
        </button>
      )}
    </ActionGameFrame>
  );
}
