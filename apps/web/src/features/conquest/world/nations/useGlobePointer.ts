import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { onScreen } from './globeMath.js';
import type { Standing } from './standings.js';

const TAP_SLOP_PX = 6;
const TOUCH_REACH_PX = 22;
const MOUSE_REACH_PX = 13;

/** Finds the country nearest to the finger or the mouse, among those on the near side of the globe. */
export function useGlobePointer({
  standings,
  onPick,
  onHover,
}: {
  standings: readonly Standing[];
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  const get = useThree((state) => state.get);
  const latest = useRef({ standings, onPick, onHover });
  useEffect(() => {
    latest.current = { standings, onPick, onHover };
  });

  useEffect(() => {
    let pressed: { x: number; y: number } | null = null;

    const nationAt = ({ offsetX, offsetY, pointerType }: PointerEvent): string | null => {
      const { camera, size } = get();
      let reach = pointerType === 'touch' ? TOUCH_REACH_PX : MOUSE_REACH_PX;
      let nearest: string | null = null;
      for (const standing of latest.current.standings) {
        const spot = onScreen(standing, camera as PerspectiveCamera, size.width, size.height);
        const gap = spot ? Math.hypot(spot.x - offsetX, spot.y - offsetY) : Infinity;
        if (gap >= reach) continue;
        reach = gap;
        nearest = standing.id;
      }
      return nearest;
    };
    const onDown = (event: PointerEvent) => {
      pressed = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    };
    const onUp = (event: PointerEvent) => {
      if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > TAP_SLOP_PX) return;
      const nation = nationAt(event);
      if (nation) latest.current.onPick(nation);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.buttons) return;
      const nation = nationAt(event);
      canvas.style.cursor = nation ? 'pointer' : 'grab';
      latest.current.onHover(nation);
    };
    const onLeave = () => latest.current.onHover(null);

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [canvas, get]);
}
