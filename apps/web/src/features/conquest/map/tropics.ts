import { crestAt, smoothstep, valueNoise } from './elevation.js';

/** Drier country inside the tropics: lon, lat, radius lon, radius lat, humidity at its centre. */
const DRY_LANDS: readonly (readonly [number, number, number, number, number])[] = [
  [-40.6, -8.5, 6, 6.5, 0.2],
  [-48, -13, 10, 8.5, 0.55],
  [-68.5, 7.4, 5.5, 2.4, 0.6],
  [-70.5, 11.4, 3, 1.2, 0.3],
  [-61.3, 4.2, 2.4, 2, 0.65],
  [-65.5, -14, 3.6, 2.4, 0.68],
  [-61.5, -18, 5, 3, 0.55],
  [-57, -18, 3.6, 3, 0.68],
];
/** Degrees west of the Andes crest where the coastal desert of Peru starts, up to the gulf of Guayaquil. */
const DESERT_WEST = 0.5;

/** Frays the edges of the dry lands, so no savanna is a clean ellipse. */
const fray = (lon: number, lat: number) =>
  (valueNoise(lon * 0.4, lat * 0.4) - 0.5) * 0.9 + (valueNoise(lon * 1.3, lat * 1.3) - 0.5) * 0.45;

/** How much of a latitude is tropical: 0 from the Argentine border south, 1 from Bolivia's lowlands north. */
export const tropical = (lat: number) => smoothstep(-21, -16, lat);

/** Humidity of the tropics, from 0 (coastal desert) to 1 (rainforest). */
export function tropicalHumidity(lon: number, lat: number): number {
  const ragged = fray(lon, lat);
  let humidity = 1;
  for (const [cLon, cLat, rLon, rLat, centre] of DRY_LANDS) {
    const distance = Math.hypot((lon - cLon) / rLon, (lat - cLat) / rLat);
    humidity = Math.min(humidity, centre + (1 - centre) * smoothstep(0.2, 1.1, distance + ragged));
  }
  const west = crestAt(lat)[0] - lon;
  const desert = smoothstep(DESERT_WEST, DESERT_WEST + 0.6, west) * (1 - smoothstep(-5, -2.5, lat));
  return humidity * (1 - desert);
}
