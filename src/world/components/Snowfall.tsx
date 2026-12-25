import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../sdk/types';

export function Snowfall({
  quality,
  reducedMotion,
}: {
  quality: GraphicsQuality;
  reducedMotion: boolean;
}) {
  const count = quality === 'low' ? 240 : quality === 'medium' ? 560 : 1050;
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds, drifts } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const drf = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19384.2943;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = (r1 - 0.5) * 52;
      pos[i * 3 + 1] = r2 * 26 + 0.5;
      pos[i * 3 + 2] = (r3 - 0.5) * 48;
      spd[i] = 0.9 + r3 * 1.1;
      drf[i] = r1 * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, drifts: drf };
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
    const t = clock.elapsedTime;
    const step = Math.min(delta, 0.05);

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      arr[idx + 1] -= speeds[i] * step;
      arr[idx] += Math.sin(t * 0.6 + drifts[i]) * step * 0.35;
      if (arr[idx + 1] < 0) {
        arr[idx + 1] = 25;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#f0f9ff"
        size={quality === 'low' ? 0.14 : 0.12}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
      />
    </points>
  );
}
