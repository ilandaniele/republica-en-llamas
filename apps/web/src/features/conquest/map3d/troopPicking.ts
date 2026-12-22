import type { Camera, Vector3 } from 'three';
import type { LabelBox, Viewport } from './labelLayout.js';

/** Half of the smallest comfortable target for a finger, 44 px. */
const TOUCH_REACH_PX = 22;

export interface ScreenPoint {
  x: number;
  y: number;
}

/** The troops of a province on screen: where they stand and the count above them. */
export interface TroopMarker {
  id: string;
  foot: ScreenPoint;
  badge: LabelBox;
  /** Whether the count is showing; hidden ones cannot be tapped. */
  counted: boolean;
}

/** Projects a world point to screen pixels, in place; depth above 1 means behind the camera. */
export function toScreen(point: Vector3, camera: Camera, { width, height }: Viewport) {
  point.project(camera);
  return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height, depth: point.z };
}

function covers({ x, y, width, height }: LabelBox, tap: ScreenPoint): boolean {
  return Math.abs(tap.x - x) * 2 <= width && Math.abs(tap.y - y) * 2 <= height;
}

/** Pixels from a tap to the line between the troops and their count. */
function distanceTo({ foot, badge }: TroopMarker, tap: ScreenPoint): number {
  const dx = badge.x - foot.x;
  const dy = badge.y - foot.y;
  const along = ((tap.x - foot.x) * dx + (tap.y - foot.y) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(tap.x - foot.x - t * dx, tap.y - foot.y - t * dy);
}

/**
 * The province whose troops a tap picks, if any. A visible count always wins. Around it a finger's room
 * counts too, but only over the troops' own `land` or over none, so a neighbour never loses its taps.
 */
export function troopsAt(
  tap: ScreenPoint,
  land: string | null,
  markers: readonly TroopMarker[],
): string | null {
  const counted = markers.find((marker) => marker.counted && covers(marker.badge, tap));
  if (counted) return counted.id;
  const [nearest] = markers
    .filter(({ id }) => land === null || id === land)
    .map((marker) => ({ id: marker.id, distance: distanceTo(marker, tap) }))
    .filter(({ distance }) => distance <= TOUCH_REACH_PX)
    .sort((a, b) => a.distance - b.distance);
  return nearest?.id ?? null;
}
