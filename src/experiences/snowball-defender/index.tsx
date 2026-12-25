import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface Boulder {
  id: number;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  r: number;
  speed: number;
  golden: boolean;
}

interface Burst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function SnowballDefender({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [combo, setCombo] = useState(0);
  const [shots, setShots] = useState(0);
  const [hits, setHits] = useState(0);

  const bouldersRef = useRef<Boulder[]>([]);
  const burstsRef = useRef<Burst[]>([]);
  const spawnTimerRef = useRef(0);
  const idRef = useRef(1);
  const timeRef = useRef(60);
  const phaseRef = useRef<ActionPhase>('tutorial');
  const diffRef = useRef<ActionDifficulty>('normal');
  const scoreRef = useRef(0);
  const comboRef = useRef(0);

  phaseRef.current = phase;
  diffRef.current = difficulty;

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGame = () => {
    const duration = difficulty === 'easy' ? 75 : difficulty === 'normal' ? 60 : 45;
    bouldersRef.current = [];
    burstsRef.current = [];
    spawnTimerRef.current = 0;
    timeRef.current = duration;
    scoreRef.current = 0;
    comboRef.current = 0;
    setTimeLeft(duration);
    setScore(0);
    setCombo(0);
    setShots(0);
    setHits(0);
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

        // Sky background
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#071b2d');
        grad.addColorStop(0.55, '#13314a');
        grad.addColorStop(1, '#dbeafe');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Snowy hills
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.62);
        ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.6);
        ctx.quadraticCurveTo(w * 0.85, h * 0.7, w, h * 0.56);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        if (phaseRef.current === 'playing') {
          timeRef.current = Math.max(0, timeRef.current - dt);
          setTimeLeft(Math.ceil(timeRef.current));

          const baseSpawn =
            diffRef.current === 'easy' ? 1.35 : diffRef.current === 'normal' ? 0.95 : 0.68;
          const speedBoost = 1 + (1 - timeRef.current / 75) * 0.7;

          spawnTimerRef.current -= dt;
          if (spawnTimerRef.current <= 0) {
            spawnTimerRef.current = baseSpawn / speedBoost;
            const golden = Math.random() < 0.16;
            bouldersRef.current.push({
              id: idRef.current++,
              x: 0.12 + Math.random() * 0.76,
              y: 0.12,
              r: golden ? 22 : 28 + Math.random() * 14,
              speed: (0.14 + Math.random() * 0.08) * speedBoost * (diffRef.current === 'hard' ? 1.25 : 1),
              golden,
            });
          }

          const next: Boulder[] = [];
          for (const b of bouldersRef.current) {
            b.y += b.speed * dt;
            if (b.y > 0.96) {
              comboRef.current = 0;
              setCombo(0);
            } else {
              next.push(b);
            }
          }
          bouldersRef.current = next;

          if (timeRef.current <= 0) {
            setPhase('finished');
            sdk?.markCompleted(scoreRef.current);
          }
        }

        // Draw boulders
        for (const b of bouldersRef.current) {
          const px = b.x * w;
          const py = b.y * h;
          const scale = 0.7 + b.y * 0.65;
          const rr = b.r * scale;

          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, rr, 0, Math.PI * 2);
          const bg = ctx.createRadialGradient(px - rr * 0.3, py - rr * 0.3, rr * 0.1, px, py, rr);
          if (b.golden) {
            bg.addColorStop(0, '#fef9c3');
            bg.addColorStop(1, '#d97706');
          } else {
            bg.addColorStop(0, '#f8fafc');
            bg.addColorStop(1, '#64748b');
          }
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.strokeStyle = b.golden ? '#fde047' : '#cbd5e1';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }

        // Draw bursts
        const nextBursts: Burst[] = [];
        for (const p of burstsRef.current) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * 2.2;
          if (p.life > 0) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.5 * p.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            nextBursts.push(p);
          }
        }
        burstsRef.current = nextBursts;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sdk]);

  if (!sdk) return null;

  const handleShoot = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    setShots((s) => s + 1);

    let hitIdx = -1;
    for (let i = bouldersRef.current.length - 1; i >= 0; i -= 1) {
      const b = bouldersRef.current[i];
      const rr = b.r * (0.7 + b.y * 0.65) + 12;
      if (Math.hypot(cx - b.x * w, cy - b.y * h) <= rr) {
        hitIdx = i;
        break;
      }
    }

    if (hitIdx >= 0) {
      const target = bouldersRef.current[hitIdx];
      bouldersRef.current.splice(hitIdx, 1);
      comboRef.current += 1;
      const pts = (target.golden ? 50 : 20) + Math.min(comboRef.current, 10) * 5;
      scoreRef.current += pts;
      setScore(scoreRef.current);
      setCombo(comboRef.current);
      setHits((hh) => hh + 1);
      sdk.playChime(target.golden ? 880 : 587.33, 0.14);

      for (let k = 0; k < 14; k += 1) {
        const ang = (Math.PI * 2 * k) / 14;
        burstsRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * (90 + Math.random() * 110),
          vy: Math.sin(ang) * (90 + Math.random() * 110),
          life: 1,
          color: target.golden ? '#fde047' : '#e0f2fe',
        });
      }
    } else {
      comboRef.current = 0;
      setCombo(0);
    }
  };

  const accuracy = shots > 0 ? Math.round((hits / shots) * 100) : 100;

  return (
    <ActionGameFrame
      day={6}
      title={t(`experiences.${slug}.title`)}
      accentColor="#38bdf8"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`${timeLeft}s · ${combo}x · ${accuracy}%`}
      tutorialText={t('action.snowball.tutorial')}
      resultSummary={t('action.snowball.summary', { accuracy, hits, shots })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleShoot}
        className="h-full w-full cursor-crosshair touch-none"
      />
    </ActionGameFrame>
  );
}
