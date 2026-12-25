import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface Platform {
  x: number;
  y: number;
  w: number;
}

interface StageDef {
  platforms: Platform[];
  snowflakes: Array<{ x: number; y: number; collected: boolean }>;
  checkpointX: number;
  goalX: number;
}

function buildStages(): StageDef[] {
  return [
    {
      platforms: [
        { x: 40, y: 360, w: 180 },
        { x: 260, y: 310, w: 150 },
        { x: 460, y: 270, w: 150 },
        { x: 660, y: 310, w: 160 },
        { x: 870, y: 260, w: 170 },
      ],
      snowflakes: [
        { x: 140, y: 315, collected: false },
        { x: 330, y: 265, collected: false },
        { x: 530, y: 225, collected: false },
        { x: 740, y: 265, collected: false },
      ],
      checkpointX: 520,
      goalX: 950,
    },
    {
      platforms: [
        { x: 40, y: 370, w: 140 },
        { x: 230, y: 300, w: 120 },
        { x: 400, y: 240, w: 120 },
        { x: 570, y: 290, w: 130 },
        { x: 750, y: 220, w: 120 },
        { x: 920, y: 260, w: 150 },
      ],
      snowflakes: [
        { x: 290, y: 255, collected: false },
        { x: 460, y: 195, collected: false },
        { x: 635, y: 245, collected: false },
        { x: 810, y: 175, collected: false },
      ],
      checkpointX: 620,
      goalX: 990,
    },
  ];
}

export default function SnowmanSkyline({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [stageIdx, setStageIdx] = useState(0);
  const [score, setScore] = useState(0);

  const keysRef = useRef<Set<string>>(new Set());
  const mobileRef = useRef({ left: false, right: false, jump: false });
  const phaseRef = useRef<ActionPhase>('tutorial');
  const stageIdxRef = useRef(0);
  const stagesRef = useRef<StageDef[]>(buildStages());
  const playerRef = useRef({ x: 80, y: 300, vx: 0, vy: 0, grounded: false, spawnX: 80, spawnY: 290 });
  const scoreRef = useRef(0);

  phaseRef.current = phase;
  stageIdxRef.current = stageIdx;

  useEffect(() => {
    sdk?.markVisited();
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (e.code === 'Space' && playerRef.current.grounded) {
        playerRef.current.vy = -440;
        playerRef.current.grounded = false;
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
    stagesRef.current = buildStages();
    setStageIdx(0);
    scoreRef.current = 0;
    setScore(0);
    playerRef.current = { x: 80, y: 300, vx: 0, vy: 0, grounded: false, spawnX: 80, spawnY: 290 };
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

        // Sky
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#041224');
        grad.addColorStop(1, '#123656');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const stage = stagesRef.current[stageIdxRef.current];
        const p = playerRef.current;
        const camX = Math.max(0, p.x - w * 0.35);

        if (phaseRef.current === 'playing') {
          const keys = keysRef.current;
          const left = keys.has('ArrowLeft') || keys.has('KeyA') || mobileRef.current.left;
          const right = keys.has('ArrowRight') || keys.has('KeyD') || mobileRef.current.right;
          if (mobileRef.current.jump && p.grounded) {
            p.vy = -440;
            p.grounded = false;
            mobileRef.current.jump = false;
          }

          p.vx = ((right ? 1 : 0) - (left ? 1 : 0)) * 235;
          p.vy += 980 * dt;
          const prevY = p.y;
          p.x = Math.max(16, p.x + p.vx * dt);
          p.y += p.vy * dt;
          p.grounded = false;

          for (const plat of stage.platforms) {
            if (p.x + 14 > plat.x && p.x - 14 < plat.x + plat.w && prevY + 20 <= plat.y && p.y + 20 >= plat.y && p.vy >= 0) {
              p.y = plat.y - 20;
              p.vy = 0;
              p.grounded = true;
            }
          }

          if (p.x >= stage.checkpointX && p.spawnX < stage.checkpointX) {
            p.spawnX = stage.checkpointX;
            p.spawnY = 210;
            sdk?.playChime(659.25, 0.16);
          }

          for (const fl of stage.snowflakes) {
            if (!fl.collected && Math.hypot(p.x - fl.x, p.y - fl.y) < 30) {
              fl.collected = true;
              scoreRef.current += 50;
              setScore(scoreRef.current);
              sdk?.playChime(783.99, 0.15);
            }
          }

          if (p.y > h + 80) {
            p.x = p.spawnX;
            p.y = p.spawnY;
            p.vy = 0;
          }

          if (p.x >= stage.goalX) {
            scoreRef.current += 200;
            setScore(scoreRef.current);
            if (stageIdxRef.current + 1 < stagesRef.current.length) {
              setStageIdx((s) => s + 1);
              playerRef.current = { x: 80, y: 300, vx: 0, vy: 0, grounded: false, spawnX: 80, spawnY: 290 };
            } else {
              setPhase('finished');
              sdk?.markCompleted(scoreRef.current);
            }
          }
        }

        ctx.save();
        ctx.translate(-camX, Math.max(0, (h - 460) * 0.5));

        // Platforms
        for (const plat of stage.platforms) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(plat.x, plat.y + 8, plat.w, 24);
          ctx.fillStyle = '#f1f5f9';
          ctx.fillRect(plat.x, plat.y, plat.w, 12);
        }

        // Checkpoint flag
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(stage.checkpointX, 200, 5, 70);
        ctx.fillRect(stage.checkpointX + 5, 200, 24, 16);

        // Goal star
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(stage.goalX, 220, 22, 0, Math.PI * 2);
        ctx.fill();

        // Snowflakes
        for (const fl of stage.snowflakes) {
          if (fl.collected) continue;
          ctx.fillStyle = '#bae6fd';
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, 11, 0, Math.PI * 2);
          ctx.fill();
        }

        // Snowman character
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 8, 14, 0, Math.PI * 2);
        ctx.arc(p.x, p.y - 10, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(p.x - 10, p.y - 2, 20, 5);
        ctx.restore();
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sdk]);

  if (!sdk) return null;

  return (
    <ActionGameFrame
      day={13}
      title={t(`experiences.${slug}.title`)}
      accentColor="#bae6fd"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`S${stageIdx + 1}/2`}
      tutorialText={t('action.skyline.tutorial')}
      resultSummary={t('action.skyline.summary', { score })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <canvas ref={canvasRef} className="h-full w-full" />

      {phase === 'playing' && (
        <div className="pointer-events-auto absolute inset-x-4 bottom-4 flex justify-between lg:hidden">
          <div className="flex gap-2">
            <button
              type="button"
              onPointerDown={() => { mobileRef.current.left = true; }}
              onPointerUp={() => { mobileRef.current.left = false; }}
              className="rounded-full bg-slate-950/75 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => { mobileRef.current.right = true; }}
              onPointerUp={() => { mobileRef.current.right = false; }}
              className="rounded-full bg-slate-950/75 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25"
            >
              ▶
            </button>
          </div>
          <button
            type="button"
            onPointerDown={() => { mobileRef.current.jump = true; }}
            className="rounded-full bg-teal-400 px-6 py-3 text-sm font-bold text-slate-950"
          >
            ▲
          </button>
        </div>
      )}
    </ActionGameFrame>
  );
}
