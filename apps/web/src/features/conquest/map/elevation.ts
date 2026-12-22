/**
 * Procedural, approximate elevation in metres for land at a longitude and latitude. It is a stylised
 * relief for the game board (Andes, Puna, sierras, Patagonian plateau, flat Pampa and Chaco), not survey data.
 */

/** Andes crest: latitude, crest longitude, peak height (m). */
const CREST: readonly (readonly [number, number, number])[] = [
  [12, -75.5, 100],
  [8.5, -75.6, 500],
  [7, -75.6, 2600],
  [5, -75.4, 4600],
  [3, -76, 4700],
  [1.5, -76.9, 4200],
  [0, -78.2, 4800],
  [-1.5, -78.6, 5400],
  [-3, -79.1, 4000],
  [-5, -79.2, 2900],
  [-7, -78.4, 4000],
  [-9, -77.6, 6000],
  [-10.5, -76.7, 5600],
  [-12, -75.6, 5000],
  [-13.5, -73.2, 5400],
  [-14.8, -71.4, 5600],
  [-16.5, -69, 5000],
  [-18, -69.1, 5400],
  [-20, -68.6, 5200],
  [-22, -67.9, 5400],
  [-23, -67.3, 5500],
  [-24, -68, 5800],
  [-25, -68.5, 6000],
  [-26, -68.4, 6000],
  [-27, -68.8, 6400],
  [-28, -69.1, 5800],
  [-29, -69.7, 5400],
  [-30, -70, 5200],
  [-31, -70.3, 5500],
  [-32.6, -70.1, 6500],
  [-34, -70.1, 5200],
  [-35, -70.4, 4300],
  [-36, -70.6, 4000],
  [-37, -71.1, 3200],
  [-38, -71, 2900],
  [-39.5, -71.5, 3000],
  [-41, -71.9, 2600],
  [-43, -71.8, 2200],
  [-45, -71.7, 2400],
  [-46.5, -72.1, 3000],
  [-48, -72.9, 2800],
  [-49.3, -73.1, 3200],
  [-50.5, -73.3, 2500],
  [-51.5, -72.8, 1900],
  [-52.5, -72.5, 1400],
  [-53.5, -71.5, 1300],
  [-54.5, -69.8, 1800],
  [-55.5, -68.5, 600],
];

/** Ranges and plateaus away from the main crest: lon, lat, height, radius lon, radius lat, flatness. */
const RANGES: readonly (readonly [number, number, number, number, number, number])[] = [
  [-64.7, -31.4, 1700, 0.35, 1.2, 1],
  [-66, -32.8, 1300, 0.3, 0.6, 1],
  [-67.8, -29, 4300, 0.28, 0.6, 1],
  [-66.9, -28.9, 2800, 0.3, 0.7, 1],
  [-65.9, -28.2, 2300, 0.25, 0.6, 1],
  [-65.5, -28.9, 1400, 0.2, 0.5, 1],
  [-66, -27.1, 4400, 0.28, 0.55, 1],
  [-65.8, -25.6, 3600, 0.35, 1.1, 1],
  [-64.9, -23.6, 2600, 0.4, 1.4, 1],
  [-65.4, -24.9, 2500, 0.3, 0.8, 1],
  [-68.9, -31.2, 3300, 0.3, 1.6, 1],
  [-67.9, -31.4, 2800, 0.18, 0.3, 1],
  [-69.3, -36.4, 3000, 0.35, 0.35, 1],
  [-61.9, -38.1, 1000, 0.45, 0.18, 1],
  [-59.2, -37.4, 400, 1, 0.25, 1],
  [-67.5, -41.2, 1300, 1.3, 0.7, 2],
  [-54.3, -26.6, 600, 0.8, 0.9, 1],
  [-50.5, -27.4, 1100, 1.6, 1.8, 1],
  [-49.6, -24.6, 1000, 1.6, 1.4, 1],
  [-55.6, -32.4, 260, 1.2, 0.8, 1],
  [-59.3, -51.7, 450, 0.9, 0.25, 1],
  [-66.3, -17.4, 3900, 1.5, 0.6, 2],
  [-76.4, 5, 2600, 0.3, 2.2, 1],
  [-73.4, 5.4, 3500, 0.7, 1.5, 1],
  [-74.6, 3.6, 2900, 0.45, 1, 1],
  [-72.6, 7.3, 3400, 0.4, 0.8, 1],
  [-71, 8.6, 3800, 0.9, 0.4, 1],
  [-73.7, 10.8, 4600, 0.35, 0.3, 1],
  [-67, 10.3, 1500, 1.8, 0.25, 1],
  [-62.4, 5.2, 1300, 2, 1.3, 2],
  [-60.8, 5.2, 2300, 0.5, 0.4, 1],
  [-65.6, 3.6, 1300, 1.5, 1.3, 1],
  [-64.6, 1.4, 1600, 1.6, 0.5, 1],
  [-55, 2, 500, 3, 0.8, 1],
  [-44.7, -22.3, 1900, 1.3, 0.4, 1],
  [-45.6, -23.2, 1000, 1.8, 0.3, 1],
  [-41.9, -20.5, 1700, 0.4, 0.5, 1],
  [-43.5, -18.5, 1400, 0.6, 2.2, 1],
  [-41.5, -12.8, 1400, 0.8, 1.3, 1],
  [-47.8, -15.2, 1100, 1.9, 2, 2],
  [-57, -14.5, 650, 4, 1.2, 2],
  [-51, -6.2, 650, 1.3, 0.6, 1],
  [-41, -5, 700, 0.4, 1.5, 1],
  [-36.5, -7.5, 800, 0.7, 1.2, 1],
];

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

let lastCrest: { lat: number; crest: [number, number] } | null = null;

/** Longitude and height of the Andes crest. Raster rows share a latitude, so the last lookup is kept. */
export function crestAt(lat: number): [number, number] {
  if (lastCrest?.lat !== lat) lastCrest = { lat, crest: interpolateCrest(lat) };
  return lastCrest.crest;
}

function interpolateCrest(lat: number): [number, number] {
  if (lat >= CREST[0]![0]) return [CREST[0]![1], CREST[0]![2]];
  for (let i = 1; i < CREST.length; i++) {
    const [lat1, lon1, h1] = CREST[i]!;
    if (lat >= lat1) {
      const [lat0, lon0, h0] = CREST[i - 1]!;
      const t = (lat - lat0) / (lat1 - lat0);
      return [lon0 + (lon1 - lon0) * t, h0 + (h1 - h0) * t];
    }
  }
  const last = CREST.at(-1)!;
  return [last[1], last[2]];
}

function hash(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

export function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = smoothstep(0, 1, x - xi);
  const v = smoothstep(0, 1, y - yi);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Ridged multifractal noise in [0, 1]: sharp crests for mountain texture. */
function ridged(x: number, y: number): number {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let octave = 0; octave < 4; octave++) {
    const n = 1 - Math.abs(valueNoise(x * frequency, y * frequency) * 2 - 1);
    sum += n * n * amplitude;
    amplitude *= 0.5;
    frequency *= 2.1;
  }
  return sum / 0.9375;
}

function ranges(lon: number, lat: number): number {
  let height = 0;
  for (const [cLon, cLat, peak, rLon, rLat, flatness] of RANGES) {
    const dx = (lon - cLon) / rLon;
    const dy = (lat - cLat) / rLat;
    const r2 = dx * dx + dy * dy;
    if (r2 > 9) continue;
    height = Math.max(height, peak * Math.exp(-(r2 ** flatness)));
  }
  return height;
}

/** Below this height the crest is running out, and its foothills with it. */
const LOWEST_FOOTHILL_CREST = 2500;

/** `borderLon` (the Chilean border read from the map) replaces the traced crest where known. */
export function elevationAt(lon: number, lat: number, borderLon?: number): number {
  const [tracedLon, crestHeight] = crestAt(lat);
  const crestLon = borderLon ?? tracedLon;
  const d = lon - crestLon;
  const north = smoothstep(-28.4, -26.4, lat);
  const patagonia = smoothstep(-37.5, -39.5, lat);

  const altiplano = north * (1 - smoothstep(-15.6, -13.6, lat));
  const peru = smoothstep(-17, -14, lat) * (1 - smoothstep(-7, -4, lat));

  const eastWidth = 0.42 + 0.15 * north + 0.7 * peru;
  const ridge = crestHeight * Math.exp(-((d / (d > 0 ? eastWidth : 0.55 + 0.35 * peru)) ** 2));
  const punaEdge = 2.3 + 0.7 * smoothstep(-22.5, -20.5, lat);
  const puna =
    3700 * altiplano * smoothstep(-2.1, -1.4, d) * (1 - smoothstep(punaEdge - 0.5, punaEdge + 0.4, d));
  const rise = Math.min(1, crestHeight / LOWEST_FOOTHILL_CREST) * (1 - patagonia);
  const foothills = (d > 0 ? 850 * Math.exp(-d / 2.2) : 1300 * Math.exp(d / 1.1)) * rise;
  const meseta = d > 0 ? patagonia * 1000 * Math.max(0, 1 - (d - 0.4) / 7) ** 1.3 : 0;
  const base = 40 + Math.max(foothills, meseta);

  const relief = Math.max(ridge, puna, ranges(lon, lat), base);
  const rough = ridged(lon * 3, lat * 3);
  const mountains = smoothstep(600, 2600, relief);
  return Math.max(0, relief * (1 + (rough - 0.55) * (0.2 + 0.6 * mountains)) + (rough - 0.5) * 60);
}
