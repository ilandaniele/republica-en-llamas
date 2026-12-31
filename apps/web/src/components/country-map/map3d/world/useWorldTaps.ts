import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { MathUtils, Plane, Vector3 } from 'three';
import type { Camera, PerspectiveCamera, Ray } from 'three';
import { cellAtPoint } from '@republica/game-engine';
import { tappedCountry } from '../../atlas/atlas.js';
import type { AtlasShapes } from '../../atlas/atlasShapes.js';
import { nearestTarget } from '../../world/mapWorld.js';
import type { MapPiece, MapTown, MapWorld } from '../../world/mapWorld.js';
import { CLICK_SLOP_PX } from '../geometry.js';
import type { Viewport } from '../labelLayout.js';
import { toScreen } from '../troopPicking.js';
import { toMap } from '../world.js';
import { cellSpot } from './cells.js';
import { scaleOfPiece, spotOfPiece } from './pieceSpots.js';
import { gapToTown, townSpot } from './townSpots.js';

/** Height of a piece in its own scale, and its half width as a share of it. */
const HEAD = 0.13;
const GIRTH = 0.42;
/** Middle height of the houses: a tap on a tall front counts for the town and not for the ground behind it. */
const FRONT = 0.05;

const UP = new Vector3(0, 1, 0);
const level = new Plane();
const onFront = new Vector3();

interface Tap {
  x: number;
  y: number;
}

/** Pixels from a tap to a piece as it is drawn, however large the zoom makes it. */
function gapToPiece({ id, cell }: MapPiece, tap: Tap, camera: Camera, size: Viewport): number {
  const stand = spotOfPiece(id) ?? cellSpot(cell).clone();
  const foot = toScreen(stand.clone(), camera, size);
  const head = toScreen(stand.setY(stand.y + HEAD * scaleOfPiece(id)), camera, size);
  const isInView = [foot, head].every(({ depth }) => Math.abs(depth) <= 1);
  if (!isInView) return Infinity;
  const along = { x: head.x - foot.x, y: head.y - foot.y };
  const height = Math.hypot(along.x, along.y) || 1;
  const share = ((tap.x - foot.x) * along.x + (tap.y - foot.y) * along.y) / height ** 2;
  const near = MathUtils.clamp(share, 0, 1);
  const gap = Math.hypot(foot.x + along.x * near - tap.x, foot.y + along.y * near - tap.y);
  return Math.max(0, gap - height * GIRTH);
}

/** Pixels from a tap to the blocks of a town. */
function gapToBlocks(town: MapTown, { ray, ground, camera, size, sizes }: TownTap): number {
  const spot = townSpot(town, sizes);
  if (!spot) return Infinity;
  level.setFromNormalAndCoplanarPoint(UP, onFront.copy(spot.middle).addScaledVector(UP, FRONT));
  const front = ray.intersectPlane(level, onFront);
  const gap = Math.min(gapToTown(spot, ground), front ? gapToTown(spot, front) : Infinity);
  const distance = camera.position.distanceTo(spot.middle);
  const halfView = distance * Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov / 2));
  return (gap / halfView) * (size.height / 2);
}

interface TownTap {
  ray: Ray;
  ground: Vector3;
  camera: Camera;
  size: Viewport;
  sizes: Readonly<Record<string, number>>;
}

/** Turns a tap on the 3D map into a piece, a town or a cell of the living world. */
export function useWorldTaps(
  world: MapWorld | undefined,
  atlas: AtlasShapes | null,
  isFar: boolean,
  sizes: Readonly<Record<string, number>>,
) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  if (!world) return null;

  return (event: ThreeEvent<MouseEvent>, isOrder = false) => {
    event.stopPropagation();
    if (event.delta > CLICK_SLOP_PX) return;
    const tap = {
      x: ((event.pointer.x + 1) / 2) * size.width,
      y: ((1 - event.pointer.y) / 2) * size.height,
    };
    const point = toMap(event.point.x, event.point.z);
    const cell = cellAtPoint(...point);
    const country = tappedCountry(atlas, point, { isFar, hasCell: cell !== null });
    if (isFar) return country ? world.onNation(country) : undefined;
    const target = nearestTarget(world, {
      piece: (piece) => gapToPiece(piece, tap, camera, size),
      town: (town) => gapToBlocks(town, { ray: event.ray, ground: event.point, camera, size, sizes }),
    });
    if (target) target(isOrder);
    else if (country) world.onNation(country);
    else if (cell !== null) world.onCell(cell, isOrder);
  };
}
