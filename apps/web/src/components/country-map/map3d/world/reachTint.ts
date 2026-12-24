import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { CELL_COUNT, GRID_COLS } from '@republica/game-engine';
import type { ReliefUniforms } from '../relief.js';

/** Share of the cells around one that are within reach, for the edge to come out round. */
function softness(reach: ReadonlySet<number>, from: number, cell: number): number {
  let near = 0;
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const other = cell + row * GRID_COLS + col;
      if (reach.has(other) || other === from) near++;
    }
  }
  return near / 9;
}

function paintReach({ uReach, uReachMix }: ReliefUniforms, reach: ReadonlySet<number>, from: number) {
  const data = uReach.value.image.data as Uint8Array;
  for (let cell = 0; cell < CELL_COUNT; cell++) data[cell] = softness(reach, from, cell) * 255;
  uReach.value.needsUpdate = true;
  uReachMix.value = reach.size ? 1 : 0;
}

function clearReach({ uReachMix }: ReliefUniforms) {
  uReachMix.value = 0;
}

/** Marks on the ground itself how far the picked piece gets today; the rest of the land goes darker. */
export function useReachTint(relief: ReliefUniforms, reach: ReadonlySet<number>, from: number) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    paintReach(relief, reach, from);
    invalidate();
    return () => clearReach(relief);
  }, [relief, reach, from, invalidate]);
}
