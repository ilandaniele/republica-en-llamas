import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { Group } from 'three';
import { HOME_POSITION, HOME_TARGET } from './camera.js';

const HOME_DISTANCE = HOME_POSITION.distanceTo(HOME_TARGET);
const MIN_FACTOR = 0.5;
const MAX_FACTOR = 1.5;
const at = new Vector3();

/**
 * Scale of a map feature for a camera distance: true to its base size at the home view, compact and
 * detailed up close, and larger far away so cities stay readable on the whole map.
 */
export function zoomFactor(distance: number): number {
  return MathUtils.clamp(Math.sqrt(distance / HOME_DISTANCE), MIN_FACTOR, MAX_FACTOR);
}

/** A group ref whose scale follows the camera distance, as {@link zoomFactor} times `base`. */
export function useZoomScale(base: number) {
  const group = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (!group.current) return;
    group.current.getWorldPosition(at);
    const scale = base * zoomFactor(camera.position.distanceTo(at));
    if (Math.abs(group.current.scale.x - scale) > 1e-3) group.current.scale.setScalar(scale);
  });
  return group;
}
