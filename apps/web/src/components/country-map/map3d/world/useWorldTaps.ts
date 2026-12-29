import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { cellAtPoint } from '@republica/game-engine';
import { tappedCountry } from '../../atlas/atlas.js';
import type { AtlasShapes } from '../../atlas/atlasShapes.js';
import type { MapPiece, MapWorld } from '../../world/mapWorld.js';
import { CLICK_SLOP_PX } from '../geometry.js';
import { toScreen } from '../troopPicking.js';
import { toMap } from '../world.js';
import { cellSpot } from './cells.js';
import { spotOfPiece } from './pieceSpots.js';

/** Pixels around a piece that count as touching it: a thumb needs more than a mouse. */
const TOUCH = 26;
const HEAD = 0.1;

/** Turns a tap on the 3D map into a piece or a cell of the living world. */
export function useWorldTaps(world: MapWorld | undefined, atlas: AtlasShapes | null, isFar: boolean) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  if (!world) return null;

  const pieceAt = (x: number, y: number): MapPiece | undefined =>
    world.pieces
      .map((piece) => {
        const stand = spotOfPiece(piece.id) ?? cellSpot(piece.cell).clone();
        const spot = toScreen(stand.setY(stand.y + HEAD), camera, size);
        return { piece, gap: Math.hypot(spot.x - x, spot.y - y) };
      })
      .filter(({ gap }) => gap <= TOUCH)
      .sort((a, b) => a.gap - b.gap)[0]?.piece;

  return (event: ThreeEvent<MouseEvent>, isOrder = false) => {
    event.stopPropagation();
    if (event.delta > CLICK_SLOP_PX) return;
    const x = ((event.pointer.x + 1) / 2) * size.width;
    const y = ((1 - event.pointer.y) / 2) * size.height;
    const point = toMap(event.point.x, event.point.z);
    const cell = cellAtPoint(...point);
    const country = tappedCountry(atlas, point, { isFar, hasCell: cell !== null });
    if (country) return world.onNation(country);
    if (isFar) return;
    const piece = pieceAt(x, y);
    if (piece) world.onPiece(piece.id, isOrder);
    else if (cell !== null) world.onCell(cell, isOrder);
  };
}
