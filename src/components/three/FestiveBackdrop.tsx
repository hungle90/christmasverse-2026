import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

function SnowField({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random distribution for purity & stability
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 24634.6345;
      const seed3 = Math.sin(i * 39.425) * 19384.2943;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      pos[i * 3] = (r1 - 0.5) * 24;
      pos[i * 3 + 1] = (r2 - 0.5) * 16;
      pos[i * 3 + 2] = (r3 - 0.5) * 14 - 2;
      spd[i] = 0.25 + r3 * 0.55;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const elapsed = clock.elapsedTime;
    const step = Math.min(delta, 0.05);

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      arr[idx + 1] -= speeds[i] * step;
      arr[idx] += Math.sin(elapsed * 0.4 + i) * 0.0025;
      if (arr[idx + 1] < -8) {
        arr[idx + 1] = 8;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#e2f2ff"
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

export function FestiveBackdrop() {
  const { t } = useTranslation();
  const quality = useSettingsStore((s) => s.quality);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const detectedBackend = useSettingsStore((s) => s.detectedBackend);
  const [contextLost, setContextLost] = useState(false);

  const snowCount = quality === 'low' ? 120 : quality === 'medium' ? 240 : 400;
  const sparkleCount = quality === 'low' ? 20 : quality === 'medium' ? 36 : 60;

  if (detectedBackend === 'none' || contextLost) {
    return (
      <div className="aurora-fallback pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        {contextLost && (
          <div className="pointer-events-auto fixed bottom-4 right-4 z-40 max-w-xs rounded-2xl border border-amber-300/30 bg-slate-950/90 p-3 text-xs text-slate-200 shadow-lg backdrop-blur">
            <p className="font-semibold text-amber-300">{t('errors.contextLostTitle')}</p>
            <p className="mt-1 text-slate-300">{t('errors.contextLostBody')}</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setContextLost(false)}
                className="rounded-full bg-amber-400 px-3 py-1 font-semibold text-slate-950"
              >
                {t('errors.retry')}
              </button>
              <Link
                to="/settings"
                className="rounded-full border border-white/20 px-3 py-1 text-slate-100"
              >
                {t('nav.settings')}
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 opacity-85" aria-hidden="true">
      <Canvas
        dpr={quality === 'high' ? [1, 1.5] : 1}
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ antialias: quality !== 'low', alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => {
            setContextLost(false);
          };
          dom.addEventListener('webglcontextlost', onLost, false);
          dom.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <ambientLight intensity={0.4} />
        <SnowField count={snowCount} reducedMotion={reducedMotion} />
        <Sparkles
          count={sparkleCount}
          scale={[16, 10, 8]}
          size={1.6}
          speed={reducedMotion ? 0 : 0.25}
          opacity={0.4}
          color="#fcd34d"
        />
      </Canvas>
    </div>
  );
}
