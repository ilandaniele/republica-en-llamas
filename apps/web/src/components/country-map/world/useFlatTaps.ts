import type { MouseEvent, RefObject } from 'react';
import { cellAtPoint, cellPoint } from '@republica/game-engine';
import { tappedCountry } from '../atlas/atlas.js';
import type { AtlasShapes } from '../atlas/atlasShapes.js';
import { asideOf, nearestTarget } from './mapWorld.js';
import type { MapWorld } from './mapWorld.js';

/** Pixels between two pieces of the same cell. */
export const ASIDE = 34;

/** Turns a tap on the flat map into a piece or a cell of the living world. */
export function useFlatTaps(
  world: MapWorld | undefined,
  svg: RefObject<SVGSVGElement | null>,
  wasGesture: () => boolean,
  atlas: AtlasShapes | null,
  isFar: boolean,
) {
  if (!world) return {};
  const tap = (isOrder: boolean) => (event: MouseEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix || wasGesture()) return;
    if (isOrder) event.preventDefault();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const cell = cellAtPoint(x, y);
    const country = tappedCountry(atlas, [x, y], { isFar, hasCell: cell !== null });
    if (isFar) return country ? world.onNation(country) : undefined;
    const gapTo = (at: number, right = 0, down = 0) => {
      const [px, py] = cellPoint(at);
      return Math.hypot((px - x) * matrix.a + right * ASIDE, (py - y) * matrix.a + down * ASIDE);
    };
    const target = nearestTarget(world, {
      piece: (piece) => gapTo(piece.cell, ...asideOf(piece)),
      town: (town) => gapTo(town.cell),
    });
    if (target) target(isOrder);
    else if (country) world.onNation(country);
    else if (cell !== null) world.onCell(cell, isOrder);
  };
  return { onClick: tap(false), onContextMenu: tap(true) };
}
