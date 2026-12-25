import { useRef, useState, type MutableRefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp, Hand, Sparkles } from 'lucide-react';
import type { VirtualInput } from '../world/types';

export function MobileControls({
  virtualInputRef,
  hasNearbyPortal,
  onInteract,
  onWave,
}: {
  virtualInputRef: MutableRefObject<VirtualInput>;
  hasNearbyPortal: boolean;
  onInteract: () => void;
  onWave: () => void;
}) {
  const { t } = useTranslation();
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnob({ x: dx, y: dy });
    virtualInputRef.current.moveX = dx / maxR;
    virtualInputRef.current.moveY = -dy / maxR;
    virtualInputRef.current.run = dist / maxR > 0.85;
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
    virtualInputRef.current.run = false;
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex items-end justify-between px-4 sm:bottom-24 sm:px-6 lg:hidden">
      {/* Virtual Joystick */}
      <div
        ref={baseRef}
        role="group"
        aria-label={t('world.controls.joystick')}
        className="pointer-events-auto relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-white/20 bg-slate-950/55 backdrop-blur-md"
        onPointerDown={(e) => {
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        <div
          className="h-10 w-10 rounded-full bg-amber-300/85 shadow-lg ring-2 ring-white/40 transition-transform duration-75"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        <button
          type="button"
          onClick={onWave}
          aria-label={t('world.controls.wave')}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-slate-950/60 text-amber-200 backdrop-blur-md active:scale-95"
        >
          <Hand className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onInteract}
          aria-label={t('world.controls.interact')}
          className={`flex h-13 w-13 items-center justify-center rounded-full border text-xs font-bold backdrop-blur-md transition active:scale-95 ${
            hasNearbyPortal
              ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40'
              : 'border-white/20 bg-slate-950/60 text-slate-200'
          }`}
        >
          <Sparkles className="h-5 w-5" />
        </button>

        <button
          type="button"
          onPointerDown={() => {
            virtualInputRef.current.jumpRequested = true;
          }}
          aria-label={t('world.controls.jump')}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-teal-300/40 bg-teal-400/25 text-teal-100 backdrop-blur-md active:scale-95"
        >
          <ArrowUp className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
