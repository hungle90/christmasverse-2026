import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Undo2 } from 'lucide-react';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

interface StarNode {
  id: number;
  x: number; // 0..1
  y: number; // 0..1
}

const FIXED_STARS: StarNode[] = Array.from({ length: 22 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.4) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 2.1) * 24634.6345;
  return {
    id: i,
    x: 0.1 + (s1 - Math.floor(s1)) * 0.8,
    y: 0.12 + (s2 - Math.floor(s2)) * 0.72,
  };
});

export default function MagicOfTheStars({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const savedData = sdk?.progress.data as
    | { edges?: Array<[number, number]>; name?: string; color?: string }
    | undefined;

  const [edges, setEdges] = useState<Array<[number, number]>>(
    Array.isArray(savedData?.edges) ? savedData.edges : [[0, 3], [3, 7]],
  );
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [name, setName] = useState(savedData?.name ?? '');
  const [color, setColor] = useState(savedData?.color ?? '#a78bfa');

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const w = (canvas.width = canvas.clientWidth || 800);
    const h = (canvas.height = canvas.clientHeight || 520);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#04091a');
    bg.addColorStop(1, '#10213d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle dust stars
    for (let i = 0; i < 90; i += 1) {
      const rx = ((Math.sin(i * 45.2) * 10000) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 91.7) * 10000) % 1 + 1) % 1;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(rx * w, ry * h, 1.8, 1.8);
    }

    // Edges
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = 12;
    ctx.shadowColor = color;
    for (const [a, b] of edges) {
      const sa = FIXED_STARS[a];
      const sb = FIXED_STARS[b];
      if (!sa || !sb) continue;
      ctx.beginPath();
      ctx.moveTo(sa.x * w, sa.y * h);
      ctx.lineTo(sb.x * w, sb.y * h);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Interactive star nodes
    for (const s of FIXED_STARS) {
      const isSel = selectedStar === s.id;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, isSel ? 9 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#fde047' : '#f8fafc';
      ctx.fill();
    }

    // Constellation name
    if (name.trim()) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(name.trim(), w / 2, h - 32);
    }
  }, [edges, selectedStar, color, name]);

  if (!sdk) return null;

  const handleClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    let hit: number | null = null;
    let best = 0.055;
    for (const s of FIXED_STARS) {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < best) {
        best = d;
        hit = s.id;
      }
    }

    if (hit === null) {
      setSelectedStar(null);
      return;
    }

    if (selectedStar !== null && selectedStar !== hit) {
      setEdges((prev) => [...prev, [selectedStar, hit!]]);
      sdk.playChime(659.25 + (hit % 6) * 40, 0.16);
    }
    setSelectedStar(hit);
  };

  return (
    <CreativeStudioFrame
      day={23}
      title={t(`experiences.${slug}.title`)}
      accentColor="#a78bfa"
      canvasContainerRef={containerRef}
      exportFilename="christmasverse-constellation.png"
      onSave={() => {
        sdk.setCustomData('edges', edges);
        sdk.setCustomData('name', name);
        sdk.setCustomData('color', color);
        sdk.markCompleted(edges.length * 20);
      }}
      onReset={() => {
        setEdges([]);
        setSelectedStar(null);
        setName('');
      }}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">
            {t('final.stars.hint')}
          </p>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('final.stars.nameLabel')}
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={32}
              placeholder={t('final.stars.namePlaceholder')}
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-xs text-white focus:border-violet-300 focus:outline-none"
            />
          </label>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t('final.stars.color')}
            </p>
            <div className="flex flex-wrap gap-2">
              {['#a78bfa', '#38bdf8', '#fcd34d', '#34d399', '#f472b6', '#ffffff'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-white/25'}`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEdges((prev) => prev.slice(0, -1))}
            disabled={edges.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/15 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {t('studio.undo')} ({edges.length})
          </button>
        </div>
      }
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleClick}
        className="h-full w-full cursor-pointer touch-none"
      />
    </CreativeStudioFrame>
  );
}
