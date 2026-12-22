import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group } from 'three';
import { groundAt } from './ground.js';

const parentScale = new Vector3();

/** A group beside its parent's origin that stays on the drawn ground while the zoom scales the parent. */
export function GroundedGroup({
  origin,
  at: [x, z],
  children,
}: {
  /** World position of the parent. */
  origin: Vector3;
  at: readonly [x: number, z: number];
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  useFrame(() => {
    const scale = group.current!.parent!.getWorldScale(parentScale).x;
    group.current!.position.y = (groundAt(origin.x + x * scale, origin.z + z * scale).y - origin.y) / scale;
  });
  return (
    <group ref={group} position={[x, 0, z]}>
      {children}
    </group>
  );
}
