import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameSDK } from '../../sdk';
import { CreativeStudioFrame } from '../shared/CreativeStudioFrame';
import type { ExperienceComponentProps } from '../loader';

export default function SnowflakeStudio({ slug }: ExperienceComponentProps) {
  const { t } = useTranslation();
  const sdk = useGameSDK(slug);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [arms, setArms] = useState(6);
  const [depth, setDepth] = useState(3);
  const [branchAngle, setBranchAngle] = useState(42);
  const [color, setColor] = useState('#bae6fd');
  const [seed, setSeed] = useState(7);

  useEffect(() => {
    sdk?.markVisited();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const w = (canvas.width = canvas.clientWidth || 720);
    const h = (canvas.height = canvas.clientHeight || 520);
    const cx = w / 2;
    const cy = h / 2;
    const len = Math.min(w, h) * 0.34;

    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.65);
    bg.addColorStop(0, '#0c2942');
    bg.addColorStop(1, '#040d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 12;
    ctx.shadowColor = color;

    const radAngle = (branchAngle * Math.PI) / 180;

    const drawBranch = (length: number, level: number) => {
      if (level <= 0 || length < 4) return;
      ctx.lineWidth = Math.max(1.2, level * 1.6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -length);
      ctx.stroke();

      const steps = 2 + (seed % 2);
      for (let i = 1; i <= steps; i += 1) {
        const y = -(length * i) / (steps + 0.4);
        const subLen = length * (0.34 + ((seed + i) % 3) * 0.06);
        ctx.save();
        ctx.translate(0, y);
        ctx.rotate(radAngle);
        drawBranch(subLen, level - 1);
        ctx.rotate(-radAngle * 2);
        drawBranch(subLen, level - 1);
        ctx.restore();
      }
    };

    for (let i = 0; i < arms; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / arms);
      drawBranch(len, depth);
      ctx.restore();
    }
    ctx.restore();
  }, [arms, depth, branchAngle, color, seed]);

  if (!sdk) return null;

  return (
    <CreativeStudioFrame
      day={3}
      title={t(`experiences.${slug}.title`)}
      accentColor="#67e8f9"
      canvasContainerRef={containerRef}
      exportFilename="christmasverse-snowflake.png"
      onSave={() => {
        sdk.setCustomData('arms', arms);
        sdk.setCustomData('depth', depth);
        sdk.setCustomData('color', color);
        sdk.markCompleted(100);
      }}
      onReset={() => {
        setArms(6);
        setDepth(3);
        setBranchAngle(42);
        setColor('#bae6fd');
        setSeed(7);
      }}
      toolbar={
        <div className="space-y-4 text-sm">
          <p className="text-xs text-slate-300">{t('extra.snowflake.hint')}</p>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('extra.snowflake.symmetry')}</span>
              <span className="font-mono text-cyan-200">{arms}</span>
            </div>
            <input type="range" min={5} max={12} step={1} value={arms} onChange={(e) => setArms(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('extra.snowflake.depth')}</span>
              <span className="font-mono text-cyan-200">{depth}</span>
            </div>
            <input type="range" min={1} max={3} step={1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{t('extra.snowflake.angle')}</span>
              <span className="font-mono text-cyan-200">{branchAngle}°</span>
            </div>
            <input type="range" min={20} max={75} step={1} value={branchAngle} onChange={(e) => setBranchAngle(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>

          <div className="flex flex-wrap gap-2">
            {['#bae6fd', '#ffffff', '#67e8f9', '#a78bfa', '#fde68a', '#f9a8d4'].map((c) => (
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

          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="w-full rounded-xl bg-cyan-400 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300"
          >
            {t('extra.snowflake.randomize')}
          </button>
        </div>
      }
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </CreativeStudioFrame>
  );
}
