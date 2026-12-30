import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { Group } from 'three';
import { HOME_DISTANCE } from './camera.js';

export const MIN_FACTOR = 0.5;
const MAX_FACTOR = 1.5;
/** Figures keep shrinking up close, so they do not tower over the city they stand in. */
export const FIGURE_FACTOR = 0.34;
/** Buildings stop growing here: on the wide views a town takes less room than its province's troops. */
export const BUILDING_FACTOR = 0.6;
const at = new Vector3();

/**
 * Scale of a map feature for a camera distance: true to its base size at the home view, compact and
 * detailed up close, and larger far away, up to `max`, so what matters stays readable on the whole map.
 */
export function zoomFactor(distance: number, max = MAX_FACTOR, min = MIN_FACTOR): number {
  return MathUtils.clamp(Math.sqrt(distance / HOME_DISTANCE), min, max);
}

/** A group ref whose scale follows the camera distance, as {@link zoomFactor} times `base`. */
export function useZoomScale(base: number, max?: number, min?: number) {
  const group = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (!group.current) return;
    group.current.getWorldPosition(at);
    const scale = base * zoomFactor(camera.position.distanceTo(at), max, min);
    if (Math.abs(group.current.scale.x - scale) > 1e-3) group.current.scale.setScalar(scale);
  });
  return group;
}
