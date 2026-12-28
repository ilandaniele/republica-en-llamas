import type { MouseEvent, RefObject } from 'react';
import { cellAtPoint, cellPoint } from '@republica/game-engine';
import { asideOf } from './mapWorld.js';
import type { MapWorld } from './mapWorld.js';

const TOUCH_PX = 24;
/** Pixels between two pieces of the same cell. */
export const ASIDE = 34;

/** Turns a tap on the flat map into a piece or a cell of the living world. */
export function useFlatTaps(
  world: MapWorld | undefined,
  svg: RefObject<SVGSVGElement | null>,
  wasGesture: () => boolean,
) {
  if (!world) return {};
  const tap = (isOrder: boolean) => (event: MouseEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix || wasGesture()) return;
    if (isOrder) event.preventDefault();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const nearest = world.pieces
      .map((piece) => {
        const [px, py] = cellPoint(piece.cell);
        const [right, down] = asideOf(piece);
        const gap = Math.hypot((px - x) * matrix.a + right * ASIDE, (py - y) * matrix.a + down * ASIDE);
        return { id: piece.id, gap };
      })
      .sort((a, b) => a.gap - b.gap)[0];
    const cell = cellAtPoint(x, y);
    if (nearest && nearest.gap <= TOUCH_PX) world.onPiece(nearest.id);
    else if (cell !== null) world.onCell(cell, isOrder);
  };
  return { onClick: tap(false), onContextMenu: tap(true) };
}
