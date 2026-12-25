import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

interface WaterLantern {
  x: number;
  y: number;
  speed: number;
  color: string;
}

export default function LanternDrift({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lanternsRef = useRef<WaterLantern[]>([
    { x: 0.25, y: 0.65, speed: 0.02, color: '#fde047' },
    { x: 0.58, y: 0.58, speed: 0.015, color: '#fb923c' },
  ]);

  const [color, setColor] = useState('#fde047');
  const [count, setCount] = useState(2);

  useEffect(() => {
    sdk?.markVisited();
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

        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#040d1d');
        grad.addColorStop(0.45, '#0b2540');
        grad.addColorStop(1, '#041320');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        for (const l of lanternsRef.current) {
          l.x = (l.x + l.speed * dt) % 1.08;
          const px = l.x * w;
          const py = l.y * h + Math.sin(now * 0.0018 + l.y * 10) * 6;

          const glow = ctx.createRadialGradient(px, py, 2, px, py, 44);
          glow.addColorStop(0, l.color);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 44, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = l.color;
          ctx.fillRect(px - 10, py - 14, 20, 22);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sdk) return null;

  const launchAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = Math.max(0.42, Math.min(0.92, (e.clientY - rect.top) / rect.height));
    lanternsRef.current.push({ x, y, speed: 0.015 + Math.random() * 0.02, color });
    setCount(lanternsRef.current.length);
    sdk.playChime(587.33 + Math.random() * 160, 0.25);
  };

  return (
    <CreativeStudioFrame
      day={10}
      title={t(`experiences.${slug}.title`)}
      accentColor="#fdba74"
      canvasContainerRef={containerRef}
      exportFilename="christmasverse-lantern-drift.png"
      onSave={() => sdk.markCompleted(count * 10)}
      onReset={() => {
        lanternsRef.current = [];
        setCount(0);
      }}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs text-slate-300">{t('extra.lanternDrift.hint')}</p>
          <div className="flex gap-2">
            {['#fde047', '#fb923c', '#fda4af', '#67e8f9', '#a78bfa'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-white/25'}`}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>
          <p className="text-xs text-amber-200">{t('extra.lanternDrift.count', { count })}</p>
        </div>
      }
    >
      <canvas ref={canvasRef} onPointerDown={launchAt} className="h-full w-full cursor-pointer touch-none" />
    </CreativeStudioFrame>
  );
}
