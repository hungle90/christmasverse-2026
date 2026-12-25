import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import {
  ActionGameFrame,
  type ActionDifficulty,
  type ActionPhase,
} from '../shared/ActionGameFrame';
import type { ExperienceComponentProps } from '../loader';

interface TrackConfig {
  id: string;
  nameKey: string;
  bg: string;
  trackColor: string;
  rx: number;
  ry: number;
}

const TRACKS: TrackConfig[] = [
  { id: 'starshine', nameKey: 'action.sleigh.tracks.starshine', bg: '#081b2e', trackColor: '#e2e8f0', rx: 0.36, ry: 0.34 },
  { id: 'aurora', nameKey: 'action.sleigh.tracks.aurora', bg: '#051f24', trackColor: '#cffafe', rx: 0.39, ry: 0.28 },
  { id: 'candy', nameKey: 'action.sleigh.tracks.candy', bg: '#261019', trackColor: '#ffe4e6', rx: 0.31, ry: 0.37 },
];

export default function PolarSleighCup({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<ActionPhase>('tutorial');
  const [difficulty, setDifficulty] = useState<ActionDifficulty>('normal');
  const [trackIdx, setTrackIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lap, setLap] = useState(1);
  const [elapsed, setElapsed] = useState(0);

  const keysRef = useRef<Set<string>>(new Set());
  const phaseRef = useRef<ActionPhase>('tutorial');
  const trackIdxRef = useRef(0);
  const diffRef = useRef<ActionDifficulty>('normal');
  const mobileSteerRef = useRef(0);
  const stateRef = useRef({
    angle: 0,
    speed: 0.45,
    laneOffset: 0,
    laps: 0,
    time: 0,
    ai: [
      { angle: 0.05, lane: -0.05, speed: 0.56, color: '#38bdf8' },
      { angle: 0.02, lane: 0.05, speed: 0.52, color: '#34d399' },
      { angle: -0.03, lane: 0.02, speed: 0.49, color: '#f472b6' },
    ],
  });

  phaseRef.current = phase;
  trackIdxRef.current = trackIdx;
  diffRef.current = difficulty;

  useEffect(() => {
    sdk?.markVisited();
    const down = (e: KeyboardEvent) => keysRef.current.add(e.code);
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
    const aiMult = difficulty === 'easy' ? 0.88 : difficulty === 'normal' ? 1.0 : 1.15;
    stateRef.current = {
      angle: 0,
      speed: 0.48,
      laneOffset: 0,
      laps: 0,
      time: 0,
      ai: [
        { angle: 0.06, lane: -0.05, speed: 0.56 * aiMult, color: '#38bdf8' },
        { angle: 0.03, lane: 0.05, speed: 0.51 * aiMult, color: '#34d399' },
        { angle: -0.02, lane: 0.015, speed: 0.47 * aiMult, color: '#f472b6' },
      ],
    };
    setLap(1);
    setElapsed(0);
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
        const track = TRACKS[trackIdxRef.current];
        const cx = w / 2;
        const cy = h / 2;
        const rx = w * track.rx;
        const ry = h * track.ry;

        ctx.fillStyle = track.bg;
        ctx.fillRect(0, 0, w, h);

        // Track oval
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.lineWidth = Math.min(w, h) * 0.14;
        ctx.strokeStyle = track.trackColor;
        ctx.stroke();

        // Dashed center line
        ctx.setLineDash([12, 12]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(15,23,42,0.28)';
        ctx.stroke();
        ctx.restore();

        // Start/Finish line
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx + rx - 28, cy - 4, 56, 8);

        // Boost pad
        const bx = cx + Math.cos(Math.PI) * rx;
        const by = cy + Math.sin(Math.PI) * ry;
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();

        const st = stateRef.current;
        if (phaseRef.current === 'playing') {
          st.time += dt;
          setElapsed(st.time);

          const keys = keysRef.current;
          const steer =
            mobileSteerRef.current +
            (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) -
            (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
          const accel = keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0;
          const brake = keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0;

          st.laneOffset = Math.max(-0.08, Math.min(0.08, st.laneOffset + steer * dt * 0.25));
          const targetSpeed = accel ? 0.92 : brake ? 0.28 : 0.62;
          st.speed += (targetSpeed - st.speed) * dt * 2.5;

          const prevAngle = st.angle;
          // Boost check near PI
          if (Math.abs((st.angle % (Math.PI * 2)) - Math.PI) < 0.14) {
            st.speed = 1.25;
          }
          st.angle += st.speed * dt;

          // Lap check
          if (Math.floor(st.angle / (Math.PI * 2)) > Math.floor(prevAngle / (Math.PI * 2))) {
            st.laps += 1;
            setLap(Math.min(3, st.laps + 1));
            sdk?.playChime(783.99, 0.2);
            if (st.laps >= 3) {
              const finalPts = Math.max(200, Math.round(1500 - st.time * 18));
              setScore(finalPts);
              setPhase('finished');
              sdk?.markCompleted(finalPts);
            }
          }

          for (const bot of st.ai) {
            bot.angle += bot.speed * dt;
          }
        }

        // Draw AI sleighs
        for (const bot of st.ai) {
          const px = cx + Math.cos(bot.angle) * rx * (1 + bot.lane);
          const py = cy + Math.sin(bot.angle) * ry * (1 + bot.lane);
          ctx.fillStyle = bot.color;
          ctx.beginPath();
          ctx.arc(px, py, 11, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Player sleigh
        const px = cx + Math.cos(st.angle) * rx * (1 + st.laneOffset);
        const py = cy + Math.sin(st.angle) * ry * (1 + st.laneOffset);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px, py, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fcd34d';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sdk]);

  if (!sdk) return null;

  return (
    <ActionGameFrame
      day={8}
      title={t(`experiences.${slug}.title`)}
      accentColor="#f87171"
      phase={phase}
      difficulty={difficulty}
      score={score}
      bestScore={sdk.progress.bestScore}
      extraStat={`L${lap}/3 · ${elapsed.toFixed(1)}s`}
      tutorialText={t('action.sleigh.tutorial')}
      resultSummary={t('action.sleigh.summary', { time: elapsed.toFixed(1) })}
      onDifficultyChange={setDifficulty}
      onStart={startGame}
      onTogglePause={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
      onRestart={startGame}
    >
      <canvas ref={canvasRef} className="h-full w-full" />

      {/* Track Picker */}
      <div className="pointer-events-auto absolute left-4 top-4 z-10 flex gap-1.5">
        {TRACKS.map((tr, i) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => setTrackIdx(i)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              trackIdx === i
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-950/65 text-slate-200 ring-1 ring-white/15'
            }`}
          >
            {t(tr.nameKey)}
          </button>
        ))}
      </div>

      {/* Mobile steer buttons */}
      {phase === 'playing' && (
        <div className="pointer-events-auto absolute inset-x-4 bottom-4 flex justify-between lg:hidden">
          <button
            type="button"
            onPointerDown={() => {
              mobileSteerRef.current = -1;
            }}
            onPointerUp={() => {
              mobileSteerRef.current = 0;
            }}
            className="rounded-full bg-slate-950/75 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/25"
          >
            ◀
          </button>
          <button
            type="button"
            onPointerDown={() => {
              mobileSteerRef.current = 1;
            }}
            onPointerUp={() => {
              mobileSteerRef.current = 0;
            }}
            className="rounded-full bg-slate-950/75 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/25"
          >
            ▶
          </button>
        </div>
      )}
    </ActionGameFrame>
  );
}
