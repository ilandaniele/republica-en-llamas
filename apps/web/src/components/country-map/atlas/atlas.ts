import { useEffect, useState } from 'react';
import { project } from '../map/geography.js';
import { pointInRing } from '../map/rings.js';
import type { Point, Ring } from '../map/rings.js';
import type { AtlasShapes } from './atlasShapes.js';

const [LEFT, TOP] = project(-180, 84);
const [RIGHT, BOTTOM] = project(180, -60);

/** Every inhabited land of the Earth, in the units of the map of Argentina. */
export const WORLD_BOUNDS = { x: LEFT, y: TOP, width: RIGHT - LEFT, height: BOTTOM - TOP } as const;

/** On the flat map, from this many times the home view the world takes over from the country. */
export const FAR_ZOOM = 2.2;

export interface AtlasCountry {
  /** ISO code in lower case, or `none` for a few scattered rocks. */
  id: string;
  rings: readonly Ring[];
  /** Average colour of its land from space. */
  ground: string;
  /** Left, top, right and bottom. */
  box: readonly [number, number, number, number];
  /** It is already drawn, with its own relief, as the scenery around Argentina. */
  isScenery: boolean;
}

/** The country at a point of the map, or null at sea. */
export function countryAt(atlas: AtlasShapes, point: Point): AtlasCountry | null {
  const [x, y] = point;
  const holds = ({ box: [left, top, right, bottom], rings }: AtlasCountry) =>
    x >= left && x <= right && y >= top && y <= bottom && rings.some((ring) => pointInRing(point, ring));
  return [...atlas.countries].reverse().find(holds) ?? null;
}

/**
 * The country a tap picks. Up close, only those with no cells of their own to walk on; from afar, any of them.
 */
export function tappedCountry(
  atlas: AtlasShapes | null,
  point: Point,
  { isFar, hasCell }: { isFar: boolean; hasCell: boolean },
): string | null {
  return atlas && (isFar || !hasCell) ? (countryAt(atlas, point)?.id ?? null) : null;
}

let shapes: Promise<AtlasShapes> | null = null;

/** The countries of the world, in a chunk of their own that loads after the first paint. */
export function useAtlas(): AtlasShapes | null {
  const [atlas, setAtlas] = useState<AtlasShapes | null>(null);
  useEffect(() => {
    let isGone = false;
    shapes ??= import('./atlasShapes.js').then(({ ATLAS }) => ATLAS);
    shapes.then(
      (loaded) => {
        if (!isGone) setAtlas(loaded);
      },
      () => {
        shapes = null;
      },
    );
    return () => {
      isGone = true;
    };
  }, []);
  return atlas;
}
