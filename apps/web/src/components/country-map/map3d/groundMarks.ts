import { DataTexture, LinearFilter, RGFormat, UnsignedByteType } from 'three';
import type { Point, Ring } from '../map/rings.js';
import { TERRAIN_BOUNDS } from '../map/terrain.js';

/** Something that wears the ground around it, in map units. */
export interface Footprint {
  at: Point;
  /** The ground is fully worn this far, and untouched from twice as far. */
  radius: number;
}

export interface GroundMarks {
  /** City blocks: paving, yards and gardens. */
  urban: readonly Footprint[];
  /** Farmyards and work sites: bare soil. */
  worn: readonly Footprint[];
  roads: readonly Ring[];
}

const { x: LEFT, y: TOP, width: COLS, height: ROWS } = TERRAIN_BOUNDS;
const URBAN = 0;
const WORN = 1;
const ROAD_RADIUS = 0.75;
const ROAD_STEP = 0.5;
/** Wear above which nothing grows: grass reaches the last gardens of a town, and keeps clear of roads and yards. */
const CLEARED = { [URBAN]: 170, [WORN]: 60 } as const;

/** Tells whether people have cleared a spot, in map units, for a town, a road or a yard. */
export function clearings({ image }: DataTexture): (x: number, y: number) => boolean {
  const data = image.data as Uint8Array;
  return (x, y) => {
    const texel = (Math.floor(y - TOP) * COLS + Math.floor(x - LEFT)) * 2;
    return (data[texel + URBAN] ?? 0) > CLEARED[URBAN] || (data[texel + WORN] ?? 0) > CLEARED[WORN];
  };
}

/** One texel per map unit: red for towns and green for bare soil, fading out so no edge shows. */
export function paintGroundMarks({ urban, worn, roads }: GroundMarks): DataTexture {
  const data = new Uint8Array(COLS * ROWS * 2);
  const stamp = ({ at: [x, y], radius }: Footprint, channel: number) => {
    const reach = radius * 2;
    for (let row = Math.floor(y - reach - TOP); row <= y + reach - TOP; row++) {
      for (let column = Math.floor(x - reach - LEFT); column <= x + reach - LEFT; column++) {
        if (row < 0 || column < 0 || row >= ROWS || column >= COLS) continue;
        const away = Math.hypot(LEFT + column + 0.5 - x, TOP + row + 0.5 - y);
        const wear = Math.max(0, Math.min(1, 2 - away / radius)) * 255;
        const texel = (row * COLS + column) * 2 + channel;
        data[texel] = Math.max(data[texel]!, wear);
      }
    }
  };
  for (const footprint of urban) stamp(footprint, URBAN);
  for (const footprint of worn) stamp(footprint, WORN);
  for (const road of roads) {
    for (let i = 1; i < road.length; i++) {
      const [from, to] = [road[i - 1]!, road[i]!];
      const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / ROAD_STEP);
      for (let step = 0; step <= steps; step++) {
        const t = step / steps;
        const at: Point = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        stamp({ at, radius: ROAD_RADIUS }, WORN);
      }
    }
  }
  const texture = new DataTexture(data, COLS, ROWS, RGFormat, UnsignedByteType);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
