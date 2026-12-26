import { Color } from 'three';
import { capitalAt, cityAt } from '@republica/game-engine';
import type { MapRuin } from '../world/mapWorld.js';

const ASH = new Color('#8f8a5a');
const MOST_ASH = 0.75;

/** The colour of a province under so much radioactive ash, from 0 to 100. */
export function ashen(color: string, fallout = 0): string {
  if (!fallout) return color;
  return `#${new Color(color).lerp(ASH, (fallout / 100) * MOST_ASH).getHexString()}`;
}

export const NOTHING: ReadonlySet<string> = new Set();

/** Cities that no longer stand: the provincial capitals by province, the rest by name. */
export function razedIn(ruins: readonly MapRuin[] = []): ReadonlySet<string> {
  if (!ruins.length) return NOTHING;
  return new Set(ruins.map(({ cell }) => capitalAt(cell) ?? cityAt(cell)!.name));
}
