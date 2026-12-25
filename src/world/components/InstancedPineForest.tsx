import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export interface PineInstance {
  pos: [number, number, number];
  scale: number;
}

const DEFAULT_PINES: PineInstance[] = [
  { pos: [-11.5, 0, -7.8], scale: 1.35 },
  { pos: [-13.4, 0, -6.2], scale: 1.1 },
  { pos: [-9.2, 0, -9.2], scale: 1.25 },
  { pos: [-12.5, 0, -10.5], scale: 1.45 },
  { pos: [-15.1, 0, -8.8], scale: 1.05 },
  { pos: [-7.6, 0, -7.5], scale: 0.95 },
  { pos: [-10.2, 0, -6.2], scale: 0.92 },
  { pos: [-14.2, 0, -3.5], scale: 1.18 },
  { pos: [-15.8, 0, 1.8], scale: 1.22 },
  { pos: [-13.8, 0, 6.8], scale: 1.08 },
  { pos: [-10.2, 0, 9.6], scale: 1.15 },
  { pos: [6.8, 0, -6.8], scale: 1.28 },
  { pos: [8.8, 0, -8.5], scale: 1.4 },
  { pos: [11.2, 0, -7.2], scale: 1.12 },
  { pos: [13.5, 0, -5.8], scale: 1.3 },
  { pos: [14.8, 0, -2.5], scale: 1.05 },
  { pos: [16.2, 0, 1.2], scale: 1.2 },
  { pos: [15.4, 0, 7.2], scale: 1.1 },
  { pos: [12.5, 0, 11.4], scale: 1.02 },
  { pos: [-4.2, 0, 12.6], scale: 1.16 },
  { pos: [-0.8, 0, 13.8], scale: 0.95 },
  { pos: [2.4, 0, 13.2], scale: 1.08 },
  // Extra lush perimeter ring (zero additional draw calls via InstancedMesh!)
  { pos: [-17.6, 0, -4.5], scale: 1.5 },
  { pos: [-18.2, 0, -0.5], scale: 1.32 },
  { pos: [-17.8, 0, 4.2], scale: 1.4 },
  { pos: [-16.2, 0, 9.8], scale: 1.28 },
  { pos: [-12.5, 0, 13.6], scale: 1.35 },
  { pos: [-7.4, 0, 14.8], scale: 1.22 },
  { pos: [1.2, 0, 16.5], scale: 1.18 },
  { pos: [6.5, 0, 16.2], scale: 1.28 },
  { pos: [14.2, 0, 13.8], scale: 1.32 },
  { pos: [17.8, 0, 9.2], scale: 1.45 },
  { pos: [19.2, 0, 4.1], scale: 1.25 },
  { pos: [18.8, 0, -1.8], scale: 1.38 },
  { pos: [17.4, 0, -6.5], scale: 1.42 },
  { pos: [15.2, 0, -9.8], scale: 1.2 },
  { pos: [-16.8, 0, -10.2], scale: 1.35 },
  { pos: [-13.8, 0, -12.6], scale: 1.48 },
];

export function InstancedPineForest({
  instances = DEFAULT_PINES,
  castShadow = true,
}: {
  instances?: PineInstance[];
  castShadow?: boolean;
}) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const lowerRef = useRef<THREE.InstancedMesh>(null);
  const upperRef = useRef<THREE.InstancedMesh>(null);
  const snowCapRef = useRef<THREE.InstancedMesh>(null);

  const count = instances.length;

  const { trunkGeo, lowerGeo, upperGeo, snowGeo } = useMemo(
    () => ({
      trunkGeo: new THREE.CylinderGeometry(0.13, 0.18, 0.7, 7),
      lowerGeo: new THREE.ConeGeometry(0.92, 1.3, 8),
      upperGeo: new THREE.ConeGeometry(0.68, 1.1, 8),
      snowGeo: new THREE.ConeGeometry(0.39, 0.55, 8),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      lowerGeo.dispose();
      upperGeo.dispose();
      snowGeo.dispose();
    };
  }, [trunkGeo, lowerGeo, upperGeo, snowGeo]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    instances.forEach((item, i) => {
      const [x, y, z] = item.pos;
      const s = item.scale;

      dummy.position.set(x, y + 0.35 * s, z);
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.05 * s, z);
      dummy.updateMatrix();
      lowerRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.78 * s, z);
      dummy.updateMatrix();
      upperRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 2.25 * s, z);
      dummy.updateMatrix();
      snowCapRef.current?.setMatrixAt(i, dummy.matrix);
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (lowerRef.current) lowerRef.current.instanceMatrix.needsUpdate = true;
    if (upperRef.current) upperRef.current.instanceMatrix.needsUpdate = true;
    if (snowCapRef.current) snowCapRef.current.instanceMatrix.needsUpdate = true;
  }, [instances]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[trunkGeo, undefined, count]} castShadow={castShadow}>
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={lowerRef} args={[lowerGeo, undefined, count]} castShadow={castShadow} receiveShadow>
        <meshStandardMaterial color="#14532d" roughness={0.85} flatShading />
      </instancedMesh>
      <instancedMesh ref={upperRef} args={[upperGeo, undefined, count]} castShadow={castShadow} receiveShadow>
        <meshStandardMaterial color="#166534" roughness={0.85} flatShading />
      </instancedMesh>
      <instancedMesh ref={snowCapRef} args={[snowGeo, undefined, count]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} flatShading />
      </instancedMesh>
    </group>
  );
}
