import { useEffect, useState } from 'react';
import { smoothstep } from './elevation.js';
import { unproject } from './geography.js';
import { getTerrain, TERRAIN_BOUNDS } from './terrain.js';
import type { Terrain } from './terrain.js';
import { tropical, tropicalHumidity } from './tropics.js';

type Rgb = readonly [number, number, number];

export const SEA_DEEP: Rgb = [8, 18, 31];
const SEA_SHELF: Rgb = [16, 46, 70];
const SEA_COAST: Rgb = [44, 92, 122];
const SHADOW: Rgb = [4, 10, 18];
const LIGHT: Rgb = [255, 244, 222];
const SNOW: Rgb = [244, 248, 255];
const BIOME = {
  forest: [40, 104, 52],
  pampa: [118, 152, 70],
  monte: [176, 128, 78],
  puna: [168, 120, 80],
  steppe: [196, 172, 116],
  andeanForest: [52, 98, 64],
} as const satisfies Record<string, Rgb>;
const BIOME_ALPHA = 0.3;

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

function write(pixels: Uint8ClampedArray, i: number, [r, g, b]: Rgb, alpha: number) {
  pixels.set([r, g, b, alpha * 255], i * 4);
}

/** Sea floor under the map: a pale coastline, the continental shelf, then deep water matching the frame. */
export function seaPixels({ land, coast }: Terrain): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(land.length * 4);
  for (let i = 0; i < land.length; i++) {
    const d = coast[i]!;
    const shallow = mix(SEA_COAST, SEA_SHELF, smoothstep(0, 5, d));
    write(pixels, i, mix(shallow, SEA_DEEP, smoothstep(6, 46, d)), 1);
  }
  return pixels;
}

/** Coastal desert, dry scrub, savanna, then rainforest. */
function tropicsColor(lon: number, lat: number): Rgb {
  const humidity = tropicalHumidity(lon, lat);
  const dry = mix(BIOME.steppe, BIOME.monte, smoothstep(0, 0.25, humidity));
  return mix(
    mix(dry, BIOME.pampa, smoothstep(0.25, 0.55, humidity)),
    BIOME.forest,
    smoothstep(0.55, 0.95, humidity),
  );
}

/** Natural vegetation of the region: Chaco and Misiones forest, Pampa grass, Cuyo scrub, Puna and Patagonian steppe. */
export function biomeColor(lon: number, lat: number, elevation: number): Rgb {
  const north = smoothstep(-33, -29, lat);
  const east = smoothstep(-65, -61, lon);
  const temperate = mix(BIOME.monte, mix(BIOME.pampa, BIOME.forest, north), east);
  const tropics = tropical(lat);
  const lowland = tropics > 0 ? mix(temperate, tropicsColor(lon, lat), tropics) : temperate;
  const south = smoothstep(-37, -41, lat);
  const andeanForest = smoothstep(-70.6, -71.6, lon) * south;
  const patagonia = mix(BIOME.steppe, BIOME.andeanForest, andeanForest);
  return mix(mix(lowland, patagonia, south), BIOME.puna, smoothstep(2200, 3400, elevation) * (1 - south));
}

function over(base: Rgb, baseAlpha: number, top: Rgb, topAlpha: number): [Rgb, number] {
  const alpha = topAlpha + baseAlpha * (1 - topAlpha);
  if (alpha === 0) return [base, 0];
  const weight = topAlpha / alpha;
  return [mix(base, top, weight), alpha];
}

/** Translucent biome tint, hillshade and snow laid over the party colours: the land reads as a physical atlas. */
/** Biome colour of one terrain raster cell. */
export function terrainBiome({ cols, elevation }: Terrain, i: number): Rgb {
  const step = TERRAIN_BOUNDS.width / cols;
  const [lon, lat] = unproject(
    TERRAIN_BOUNDS.x + ((i % cols) + 0.5) * step,
    TERRAIN_BOUNDS.y + (Math.floor(i / cols) + 0.5) * step,
  );
  return biomeColor(lon, lat, elevation[i]!);
}

export function reliefPixels(terrain: Terrain): Uint8ClampedArray<ArrayBuffer> {
  const { land, shade, elevation } = terrain;
  const pixels = new Uint8ClampedArray(land.length * 4);
  for (let i = 0; i < land.length; i++) {
    if (!land[i]) continue;
    const s = shade[i]!;
    const e = elevation[i]!;
    const snow = smoothstep(3800, 5600, e) * 0.5;
    const [top, topAlpha]: [Rgb, number] =
      s < 0
        ? [SHADOW, Math.min(0.62, -s * 1.25)]
        : snow > 0
          ? [SNOW, Math.min(0.75, snow + s)]
          : [LIGHT, Math.min(0.32, s * 1.5)];
    const [color, alpha] = over(terrainBiome(terrain, i), BIOME_ALPHA, top, topAlpha);
    write(pixels, i, color, alpha);
  }
  return pixels;
}

export interface TerrainImages {
  sea: string;
  relief: string;
}

async function toUrl(pixels: Uint8ClampedArray<ArrayBuffer>, terrain: Terrain): Promise<string> {
  const canvas = new OffscreenCanvas(terrain.cols, terrain.rows);
  canvas.getContext('2d')!.putImageData(new ImageData(pixels, terrain.cols, terrain.rows), 0, 0);
  return URL.createObjectURL(await canvas.convertToBlob({ type: 'image/png' }));
}

let images: Promise<TerrainImages> | null = null;

/** Kept for the whole session: both maps and every remount reuse the same two blob URLs. */
function loadImages(): Promise<TerrainImages> {
  images ??= (async () => {
    const terrain = getTerrain();
    const [sea, relief] = await Promise.all([
      toUrl(seaPixels(terrain), terrain),
      toUrl(reliefPixels(terrain), terrain),
    ]);
    return { sea, relief };
  })();
  return images;
}

/** Terrain images for the 2D map, built after the first paint; null until ready or without OffscreenCanvas. */
export function useTerrainImages(): TerrainImages | null {
  const [ready, setReady] = useState<TerrainImages | null>(null);
  useEffect(() => {
    if (typeof OffscreenCanvas === 'undefined') return;
    let active = true;
    const timer = setTimeout(() => {
      loadImages()
        .then((loaded) => active && setReady(loaded))
        .catch(() => undefined);
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return ready;
}
