import { Matrix4, Quaternion, Vector3 } from 'three';
import { terrainBiome } from '../../map/terrainImages.js';
import { TERRAIN_BOUNDS, getTerrain } from '../../map/terrain.js';
import { groundAt } from '../ground.js';
import { toMap } from '../world.js';

/** Side of a square of grass and gap between its tufts, in world units. */
export const PATCH = 0.12;
const GAP = 0.0052;
const SIDE = Math.round(PATCH / GAP);
export const PATCH_TUFTS = SIDE * SIDE;
/** Grass gives way to rock on slopes steeper than this and above this height. */
const MIN_LEVEL = 0.86;
const TREE_LINE = 0.24;
const UP = new Vector3(0, 1, 0);

const random = (a: number, b: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/** From bare, dry land (0.12) to wet meadow (1). */
function lushness(x: number, y: number): number {
  const terrain = getTerrain();
  const col = Math.floor(((x - TERRAIN_BOUNDS.x) / TERRAIN_BOUNDS.width) * terrain.cols);
  const row = Math.floor(((y - TERRAIN_BOUNDS.y) / TERRAIN_BOUNDS.height) * terrain.rows);
  const cell = row * terrain.cols + col;
  if (!terrain.land[cell]) return 0;
  const [r, g] = terrainBiome(terrain, cell);
  return Math.min(1, Math.max(0.12, ((g! - r!) / 255) * 5 + 0.45));
}

/** Where every tuft of a square stands: the same each time, and none on water, rock, roads or towns. */
export function growPatch(
  column: number,
  row: number,
  isCleared: (x: number, y: number) => boolean,
): Matrix4[] {
  const centre = toMap((column + 0.5) * PATCH, (row + 0.5) * PATCH);
  const lush = lushness(...centre);
  if (lush === 0) return [];
  const tufts: Matrix4[] = [];
  const turn = new Quaternion();
  for (let i = 0; i < PATCH_TUFTS; i++) {
    const chance = random(column * 53 + i, row * 91 - i);
    if (chance > lush) continue;
    const x = (column + ((i % SIDE) + random(i, row)) / SIDE) * PATCH;
    const z = (row + (Math.floor(i / SIDE) + random(column, i)) / SIDE) * PATCH;
    const { y, normal, isLand } = groundAt(x, z);
    if (!isLand || normal.y < MIN_LEVEL || y > TREE_LINE || y < 0.012 || isCleared(...toMap(x, z))) continue;
    const size = 0.27 + random(i, column + row) * 0.32;
    turn.setFromAxisAngle(UP, chance * 40);
    tufts.push(new Matrix4().compose(new Vector3(x, y, z), turn, new Vector3(size, size, size)));
  }
  return tufts;
}
