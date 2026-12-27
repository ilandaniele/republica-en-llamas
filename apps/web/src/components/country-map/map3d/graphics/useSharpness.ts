import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Matrix4 } from 'three';
import { SlowFrames } from './quality.js';

/** Under some 45 frames a second for a few frames of movement is worth a coarser picture. */
const SLOW_FRAME = 1 / 45;
const SLOW_RUN = 8;
const COARSER = 0.85;
const COARSEST = 0.8;
/** Frames still under way from before a change, which say nothing about it. */
const SETTLE = 6;
/** Milliseconds without movement before the picture is sharp again. */
const REST = 180;

let share = 1;

/**
 * Draws fewer pixels while the camera moves, only as few as this machine needs to keep up, and all of them when
 * it stops. `apply` receives the pixels to draw for each one of the page.
 */
export function useSharpness(full: number, apply: (ratio: number) => void) {
  const invalidate = useThree((state) => state.invalidate);
  const seen = useRef(new Matrix4());
  const drawn = useRef(full);
  const frames = useRef(new SlowFrames(SLOW_FRAME, SLOW_RUN));
  const settling = useRef(SETTLE);
  const timer = useRef(0);

  useEffect(() => {
    drawn.current = full;
    return () => clearTimeout(timer.current);
  }, [full]);

  useFrame(({ camera }, delta) => {
    if (camera.matrixWorld.equals(seen.current)) return;
    seen.current.copy(camera.matrixWorld);
    const draw = (ratio: number) => {
      if (ratio === drawn.current) return;
      drawn.current = ratio;
      apply(ratio);
    };
    if (settling.current > 0) settling.current--;
    else if (frames.current.add(delta) && full * share > COARSEST) {
      share = Math.max(share * COARSER, COARSEST / full);
      settling.current = SETTLE;
    }
    draw(full * share);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      frames.current.rest();
      settling.current = SETTLE;
      draw(full);
      invalidate();
    }, REST);
  });
}
