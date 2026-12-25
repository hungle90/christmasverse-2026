import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../sdk/types';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    vec3 horizon = vec3(0.08, 0.19, 0.29);
    vec3 mid = vec3(0.03, 0.09, 0.16);
    vec3 zenith = vec3(0.015, 0.035, 0.08);
    vec3 col = mix(horizon, mid, smoothstep(-0.08, 0.28, h));
    col = mix(col, zenith, smoothstep(0.22, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const AURORA_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.18 + uTime * 0.45) * 1.4 + cos(pos.x * 0.09 - uTime * 0.3) * 1.1;
    pos.z += wave;
    pos.y += sin(pos.x * 0.12 + uTime * 0.35) * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    float vertical = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
    float horizontal = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
    float curtain = 0.55 + 0.45 * sin(vUv.x * 26.0 + uTime * 0.8 + sin(vUv.x * 9.0 - uTime * 0.5) * 2.0);
    float shimmer = 0.7 + 0.3 * sin(vUv.y * 12.0 - uTime * 1.4 + vUv.x * 8.0);
    vec3 col = mix(uColorA, uColorB, vUv.y * 0.85 + 0.15 * sin(uTime * 0.4 + vUv.x * 4.0));
    float alpha = vertical * horizontal * curtain * shimmer * 0.52;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function SkyAndAurora({
  quality,
  reducedMotion,
}: {
  quality: GraphicsQuality;
  reducedMotion: boolean;
}) {
  const auroraMat1 = useRef<THREE.ShaderMaterial>(null);
  const auroraMat2 = useRef<THREE.ShaderMaterial>(null);

  const skyUniforms = useMemo(() => ({}), []);
  const uniforms1 = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#2dd4bf') },
      uColorB: { value: new THREE.Color('#818cf8') },
    }),
    [],
  );
  const uniforms2 = useMemo(
    () => ({
      uTime: { value: 12 },
      uColorA: { value: new THREE.Color('#34d399') },
      uColorB: { value: new THREE.Color('#38bdf8') },
    }),
    [],
  );

  const starCount = quality === 'low' ? 700 : quality === 'medium' ? 1400 : 2400;

  useEffect(() => {
    const m1 = auroraMat1.current;
    const m2 = auroraMat2.current;
    return () => {
      m1?.dispose();
      m2?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const step = Math.min(delta, 0.05);
    if (auroraMat1.current) {
      auroraMat1.current.uniforms.uTime.value += step;
    }
    if (auroraMat2.current) {
      auroraMat2.current.uniforms.uTime.value += step * 0.85;
    }
  });

  return (
    <group>
      {/* Twilight sky dome */}
      <mesh scale={[95, 95, 95]}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Crescent Moon */}
      <group position={[-22, 22, -32]}>
        <mesh>
          <sphereGeometry args={[2.1, 24, 24]} />
          <meshBasicMaterial color="#fff6d6" />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.9, 20, 20]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.14} depthWrite={false} />
        </mesh>
      </group>

      {/* Starry sky */}
      <Stars
        radius={62}
        depth={26}
        count={starCount}
        factor={3.4}
        saturation={0.2}
        fade
        speed={reducedMotion ? 0 : 0.4}
      />

      {/* Northern Lights curtains */}
      <mesh position={[-3, 17, -28]} rotation={[0.14, 0.16, -0.05]}>
        <planeGeometry args={[52, 11, 48, 8]} />
        <shaderMaterial
          ref={auroraMat1}
          vertexShader={AURORA_VERTEX_SHADER}
          fragmentShader={AURORA_FRAGMENT_SHADER}
          uniforms={uniforms1}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {quality !== 'low' && (
        <mesh position={[10, 19.5, -24]} rotation={[0.18, -0.32, 0.06]}>
          <planeGeometry args={[42, 9.5, 40, 8]} />
          <shaderMaterial
            ref={auroraMat2}
            vertexShader={AURORA_VERTEX_SHADER}
            fragmentShader={AURORA_FRAGMENT_SHADER}
            uniforms={uniforms2}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}
