import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface Obstacle {
  x: number;
  gapY: number;
  gapH: number;
  scored: boolean;
}

export default function SleighRush({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);

  const phaseRef = useRef<ActionPhase>('tutorial');
  const diffRef = useRef<ActionDifficulty>('normal');
  const scoreRef = useRef(0);
  const sleighRef = useRef({ y: 220, vy: 0 });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const spawnRef = useRef(0);

  phaseRef.current = phase;
  diffRef.current = difficulty;

  useEffect(() => {
    sdk?.markVisited();
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          sleighRef.current.vy = -310;
        }
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGame = () => {
    sleighRef.current = { y: 220, vy: 0 };
    obstaclesRef.current = [];
    spawnRef.current = 0.6;
    scoreRef.current = 0;
    setScore(0);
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

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#041226');
        bg.addColorStop(1, '#102a46');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const s = sleighRef.current;
        const speed = diffRef.current === 'easy' ? 190 : diffRef.current === 'normal' ? 245 : 300;
        const gapSize = diffRef.current === 'easy' ? 190 : diffRef.current === 'normal' ? 155 : 130;

        if (phaseRef.current === 'playing') {
          s.vy += 820 * dt;
          s.y += s.vy * dt;

          spawnRef.current -= dt;
          if (spawnRef.current <= 0) {
            spawnRef.current = diffRef.current === 'hard' ? 1.35 : 1.75;
            obstaclesRef.current.push({
              x: w + 60,
              gapY: 90 + Math.random() * Math.max(80, h - gapSize - 180),
              gapH: gapSize,
              scored: false,
            });
          }

          const next: Obstacle[] = [];
          for (const ob of obstaclesRef.current) {
            ob.x -= speed * dt;
            if (!ob.scored && ob.x + 50 < 120) {
              ob.scored = true;
              scoreRef.current += 50;
              setScore(scoreRef.current);
              sdk?.playChime(659.25, 0.14);
            }
            const hitX = 120 + 18 > ob.x && 120 - 18 < ob.x + 52;
            const hitY = s.y - 12 < ob.gapY || s.y + 12 > ob.gapY + ob.gapH;
            if (hitX && hitY) {
              setPhase('finished');
              sdk?.markCompleted(scoreRef.current);
            }
            if (ob.x > -80) next.push(ob);
          }
          obstaclesRef.current = next;

          if (s.y < 10 || s.y > h - 10) {
            setPhase('finished');
            sdk?.markCompleted(scoreRef.current);
          }
        }

        // Draw frosted chimneys
        for (const ob of obstaclesRef.current) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(ob.x, 0, 52, ob.gapY);
          ctx.fillRect(ob.x, ob.gapY + ob.gapH, 52, h);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(ob.x - 4, ob.gapY - 10, 60, 12);
          ctx.fillRect(ob.x - 4, ob.gapY + ob.gapH - 2, 60, 12);
        }

        // Draw sleigh
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(100, s.y - 12, 42, 20);
        ctx.fillStyle = '#fcd34d';
        ctx.fillRect(96, s.y + 8, 50, 4);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sdk]);

  if (!sdk) return null;

  return (
    <ActionGameFrame
      day={2}
      title={t(`experiences.${slug}.title`)}
      accentColor="#f87171"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      tutorialText={t('extra.sleighRush.tutorial')}
      resultSummary={t('extra.sleighRush.summary', { score })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={() => {
          if (phase === 'playing') sleighRef.current.vy = -310;
        }}
        className="h-full w-full cursor-pointer touch-none"
      />
    </ActionGameFrame>
  );
}
