import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { PORTAL_PLACEMENTS, resolveCharacterCollisions } from '../portals';
import type { LumiAnimationState, VirtualInput } from '../types';

export interface LumiCharacterProps {
  enabled: boolean;
  reducedMotion: boolean;
  cameraYawRef: MutableRefObject<number>;
  lumiPosRef: MutableRefObject<THREE.Vector3>;
  lumiYawRef: MutableRefObject<number>;
  virtualInputRef: MutableRefObject<VirtualInput>;
  emoteRequest: { type: 'wave' | 'celebrate'; seq: number } | null;
  onNearestPortalChange: (slug: string | null) => void;
  onInteractKey: () => void;
  onToggleMapKey: () => void;
}

export function LumiCharacter({
  enabled,
  reducedMotion,
  cameraYawRef,
  lumiPosRef,
  lumiYawRef,
  virtualInputRef,
  emoteRequest,
  onNearestPortalChange,
  onInteractKey,
  onToggleMapKey,
}: LumiCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const scarfRef = useRef<THREE.Mesh>(null);
  const celebrateFxRef = useRef<THREE.Group>(null);

  const keysRef = useRef<Set<string>>(new Set());
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const animStateRef = useRef<LumiAnimationState>('idle');
  const emoteTimerRef = useRef(0);
  const emoteTypeRef = useRef<'wave' | 'celebrate' | null>(null);
  const lastNearestRef = useRef<string | null>(null);

  const onInteractRef = useRef(onInteractKey);
  const onToggleMapRef = useRef(onToggleMapKey);
  onInteractRef.current = onInteractKey;
  onToggleMapRef.current = onToggleMapKey;

  useEffect(() => {
    if (!emoteRequest) return;
    emoteTypeRef.current = emoteRequest.type;
    emoteTimerRef.current = emoteRequest.type === 'celebrate' ? 2.4 : 2.0;
  }, [emoteRequest]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const code = e.code;
      keysRef.current.add(code);

      if (code === 'KeyM' && !e.repeat) {
        onToggleMapRef.current();
      } else if (code === 'KeyE' && !e.repeat && enabled) {
        onInteractRef.current();
      } else if (code === 'Space' && enabled) {
        e.preventDefault();
        if (groundedRef.current) {
          velYRef.current = 7.4;
          groundedRef.current = false;
        }
      } else if (code === 'KeyV' && !e.repeat && enabled) {
        emoteTypeRef.current = 'wave';
        emoteTimerRef.current = 2.0;
      } else if (code === 'KeyC' && !e.repeat && enabled) {
        emoteTypeRef.current = 'celebrate';
        emoteTimerRef.current = 2.4;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enabled]);

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const keys = keysRef.current;
    const vInput = virtualInputRef.current;

    // Input vector
    let inputX = vInput.moveX;
    let inputZ = vInput.moveY;
    let isRunning = vInput.run || keys.has('ShiftLeft') || keys.has('ShiftRight');

    if (enabled) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputZ += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputZ -= 1;

      if (vInput.jumpRequested && groundedRef.current) {
        velYRef.current = 7.4;
        groundedRef.current = false;
        vInput.jumpRequested = false;
      }
    } else {
      inputX = 0;
      inputZ = 0;
    }

    const inputLen = Math.hypot(inputX, inputZ);
    const moving = inputLen > 0.08;

    const pos = lumiPosRef.current;

    if (moving) {
      const nx = inputX / Math.max(1, inputLen);
      const nz = inputZ / Math.max(1, inputLen);
      const speed = (isRunning ? 7.2 : 4.2) * Math.min(1, inputLen);

      // Camera-relative movement direction
      const camYaw = cameraYawRef.current;
      const forwardX = -Math.sin(camYaw);
      const forwardZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      const moveDirX = rightX * nx + forwardX * nz;
      const moveDirZ = rightZ * nx + forwardZ * nz;

      const resolved = resolveCharacterCollisions(
        pos.x + moveDirX * speed * step,
        pos.z + moveDirZ * speed * step,
      );
      pos.x = resolved.x;
      pos.z = resolved.z;

      // Smoothly rotate Lumi toward movement direction
      const targetYaw = Math.atan2(moveDirX, moveDirZ);
      let diff = targetYaw - lumiYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      lumiYawRef.current += diff * (reducedMotion ? 1 : 1 - Math.exp(-step * 12));

      // Moving cancels emotes
      emoteTimerRef.current = 0;
      emoteTypeRef.current = null;
    }

    // Gravity & jump
    if (!groundedRef.current || velYRef.current !== 0) {
      velYRef.current -= 19.5 * step;
      pos.y += velYRef.current * step;
      if (pos.y <= 0) {
        pos.y = 0;
        velYRef.current = 0;
        groundedRef.current = true;
      }
    }

    // Emote timer
    if (emoteTimerRef.current > 0) {
      emoteTimerRef.current = Math.max(0, emoteTimerRef.current - step);
      if (emoteTimerRef.current === 0) {
        emoteTypeRef.current = null;
      }
    }

    // Determine animation state
    let nextState: LumiAnimationState = 'idle';
    if (!groundedRef.current) {
      nextState = 'jump';
    } else if (moving) {
      nextState = isRunning ? 'run' : 'walk';
    } else if (emoteTypeRef.current) {
      nextState = emoteTypeRef.current;
    }
    animStateRef.current = nextState;

    // Nearest portal proximity check
    let nearestSlug: string | null = null;
    let bestDistSq = 2.9 * 2.9;
    for (const p of PORTAL_PLACEMENTS) {
      const dx = pos.x - p.position[0];
      const dz = pos.z - p.position[2];
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        nearestSlug = p.slug;
      }
    }
    if (nearestSlug !== lastNearestRef.current) {
      lastNearestRef.current = nearestSlug;
      onNearestPortalChange(nearestSlug);
    }

    // Apply transform to root
    if (rootRef.current) {
      rootRef.current.position.set(pos.x, pos.y, pos.z);
      rootRef.current.rotation.y = lumiYawRef.current;
    }

    // Animate body parts
    const body = bodyRef.current;
    const head = headRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;
    const leftLeg = leftLegRef.current;
    const rightLeg = rightLegRef.current;
    const scarf = scarfRef.current;
    const fx = celebrateFxRef.current;

    if (body && head && leftArm && rightArm && leftLeg && rightLeg && scarf) {
      if (fx) fx.visible = nextState === 'celebrate';

      if (nextState === 'idle') {
        const breath = reducedMotion ? 0 : Math.sin(t * 2.2);
        body.position.y = breath * 0.025;
        body.rotation.x = 0;
        head.rotation.z = breath * 0.04;
        leftArm.rotation.x = breath * 0.06;
        rightArm.rotation.x = -breath * 0.06;
        leftArm.rotation.z = 0.14;
        rightArm.rotation.z = -0.14;
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        scarf.rotation.x = Math.PI / 2 + breath * 0.06;
      } else if (nextState === 'walk' || nextState === 'run') {
        const freq = nextState === 'run' ? 12.5 : 7.8;
        const swing = nextState === 'run' ? 0.9 : 0.52;
        const s = reducedMotion ? 0 : Math.sin(t * freq);
        const bob = reducedMotion ? 0 : Math.abs(Math.sin(t * freq)) * (nextState === 'run' ? 0.12 : 0.06);
        body.position.y = bob;
        body.rotation.x = nextState === 'run' ? 0.16 : 0.06;
        head.rotation.z = s * 0.05;
        leftArm.rotation.x = -s * swing;
        rightArm.rotation.x = s * swing;
        leftArm.rotation.z = 0.16;
        rightArm.rotation.z = -0.16;
        leftLeg.rotation.x = s * swing;
        rightLeg.rotation.x = -s * swing;
        scarf.rotation.x = Math.PI / 2 + 0.15 + Math.abs(s) * 0.18;
      } else if (nextState === 'jump') {
        body.position.y = 0;
        body.rotation.x = -0.08;
        leftArm.rotation.x = -2.2;
        rightArm.rotation.x = -2.2;
        leftArm.rotation.z = 0.35;
        rightArm.rotation.z = -0.35;
        leftLeg.rotation.x = -0.45;
        rightLeg.rotation.x = 0.35;
        scarf.rotation.x = Math.PI / 2 + 0.35;
      } else if (nextState === 'wave') {
        body.position.y = Math.sin(t * 3.5) * 0.02;
        body.rotation.x = 0;
        leftArm.rotation.x = 0;
        leftArm.rotation.z = 0.15;
        rightArm.rotation.x = -2.45;
        rightArm.rotation.z = -0.5 + Math.sin(t * 11) * 0.38;
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        head.rotation.z = -0.08;
      } else if (nextState === 'celebrate') {
        const hop = Math.abs(Math.sin(t * 8.5)) * 0.28;
        body.position.y = hop;
        body.rotation.x = 0;
        leftArm.rotation.x = -2.7;
        rightArm.rotation.x = -2.7;
        leftArm.rotation.z = 0.3 + Math.sin(t * 9) * 0.18;
        rightArm.rotation.z = -0.3 - Math.sin(t * 9) * 0.18;
        leftLeg.rotation.x = Math.sin(t * 8.5) * 0.25;
        rightLeg.rotation.x = -Math.sin(t * 8.5) * 0.25;
        head.rotation.z = Math.sin(t * 6) * 0.1;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 5.2]}>
      {/* Soft contact shadow disc */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 16]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        {/* Winter parka torso */}
        <mesh position={[0, 0.68, 0]} castShadow>
          <capsuleGeometry args={[0.28, 0.34, 8, 12]} />
          <meshStandardMaterial color="#0d9488" roughness={0.62} />
        </mesh>
        {/* Amber fur hem */}
        <mesh position={[0, 0.45, 0]}>
          <torusGeometry args={[0.27, 0.065, 8, 16]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.9} />
        </mesh>
        {/* Glowing mini star lantern backpack */}
        <group position={[0, 0.72, -0.32]}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.34, 0.16]} />
            <meshStandardMaterial color="#92400e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.04, -0.1]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.6} />
          </mesh>
        </group>

        {/* Knitted scarf */}
        <mesh ref={scarfRef} position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.065, 8, 16]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.85} />
        </mesh>

        {/* Head & beanie */}
        <group ref={headRef} position={[0, 1.24, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.27, 16, 16]} />
            <meshStandardMaterial color="#ffe4d6" roughness={0.65} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.09, 0.02, 0.24]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.09, 0.02, 0.24]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Rosy cheeks */}
          <mesh position={[-0.15, -0.04, 0.21]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#fda4af" transparent opacity={0.75} />
          </mesh>
          <mesh position={[0.15, -0.04, 0.21]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#fda4af" transparent opacity={0.75} />
          </mesh>
          {/* Cozy beanie hat */}
          <mesh position={[0, 0.14, -0.01]} castShadow>
            <sphereGeometry args={[0.285, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27, 0.055, 8, 18]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.92} />
          </mesh>
          {/* Pom-pom */}
          <mesh position={[0, 0.44, -0.05]}>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.95} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.34, 0.88, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.24, 6, 8]} />
            <meshStandardMaterial color="#0f766e" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.7} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.34, 0.88, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.24, 6, 8]} />
            <meshStandardMaterial color="#0f766e" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.7} />
          </mesh>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.13, 0.36, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.16, 6, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.31, 0.04]} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.22]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.13, 0.36, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.16, 6, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.31, 0.04]} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.22]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
        </group>

        {/* Celebrate sparkles */}
        <group ref={celebrateFxRef} visible={false} position={[0, 1.4, 0]}>
          <Sparkles count={24} scale={[1.8, 1.2, 1.8]} size={3.2} speed={1.6} color="#fcd34d" />
        </group>
      </group>
    </group>
  );
}
