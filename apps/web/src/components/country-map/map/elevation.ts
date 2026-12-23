/** Andes crest: latitude and longitude, traced from north to south. */
const CREST: readonly (readonly [number, number])[] = [
  [12, -75.5],
  [8.5, -75.6],
  [7, -75.6],
  [5, -75.4],
  [3, -76],
  [1.5, -76.9],
  [0, -78.2],
  [-1.5, -78.6],
  [-3, -79.1],
  [-5, -79.2],
  [-7, -78.4],
  [-9, -77.6],
  [-10.5, -76.7],
  [-12, -75.6],
  [-13.5, -73.2],
  [-14.8, -71.4],
  [-16.5, -69],
  [-18, -69.1],
  [-20, -68.6],
  [-22, -67.9],
  [-23, -67.3],
  [-24, -68],
  [-25, -68.5],
  [-26, -68.4],
  [-27, -68.8],
  [-28, -69.1],
  [-29, -69.7],
  [-30, -70],
  [-31, -70.3],
  [-32.6, -70.1],
  [-34, -70.1],
  [-35, -70.4],
  [-36, -70.6],
  [-37, -71.1],
  [-38, -71],
  [-39.5, -71.5],
  [-41, -71.9],
  [-43, -71.8],
  [-45, -71.7],
  [-46.5, -72.1],
  [-48, -72.9],
  [-49.3, -73.1],
  [-50.5, -73.3],
  [-51.5, -72.8],
  [-52.5, -72.5],
  [-53.5, -71.5],
  [-54.5, -69.8],
  [-55.5, -68.5],
];

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/** Longitude of the Andes crest at a latitude. */
export function crestAt(lat: number): number {
  const south = CREST.findIndex(([at]) => lat >= at);
  if (south === 0) return CREST[0]![1];
  if (south < 0) return CREST.at(-1)![1];
  const [lat0, lon0] = CREST[south - 1]!;
  const [lat1, lon1] = CREST[south]!;
  return lon0 + ((lon1 - lon0) * (lat - lat0)) / (lat1 - lat0);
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
