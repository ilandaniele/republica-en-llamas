import { useEffect, useState } from 'react';
import { getTerrain } from './terrain.js';
import type { Terrain } from './terrain.js';

type Rgb = readonly [number, number, number];

export const SEA_DEEP: Rgb = [8, 18, 31];
const SEA_SHELF: Rgb = [16, 46, 70];
const SEA_COAST: Rgb = [44, 92, 122];
const SHADOW: Rgb = [4, 10, 18];
const LIGHT: Rgb = [255, 244, 222];
const SNOW: Rgb = [244, 248, 255];

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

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

/** Translucent hillshade and snow laid over the party colours: shadows darken, sunlit slopes warm up. */
export function reliefPixels({ land, shade, elevation }: Terrain): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(land.length * 4);
  for (let i = 0; i < land.length; i++) {
    if (!land[i]) continue;
    const s = shade[i]!;
    const snow = smoothstep(3800, 5600, elevation[i]!) * 0.5;
    if (s < 0) write(pixels, i, SHADOW, Math.min(0.62, -s * 1.25));
    else if (snow > 0) write(pixels, i, SNOW, Math.min(0.75, snow + s));
    else write(pixels, i, LIGHT, Math.min(0.32, s * 1.5));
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
