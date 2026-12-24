/**
 * Writes the walkable grid of the living-world Conquest from the same relief the map draws.
 * Run: npx tsx scripts/build-campaign-grid.ts
 */
import { writeFileSync } from 'node:fs';
import { CONQUEST_PROVINCE_IDS } from '../packages/game-engine/src/conquest/constants.js';
import { CAPITAL_CITIES, CAPITAL_NAMES } from '../apps/web/src/components/country-map/map/capitals.js';
import { project, unproject } from '../apps/web/src/components/country-map/map/geography.js';
import { parseRings, pointInRing } from '../apps/web/src/components/country-map/map/rings.js';
import { getTerrain, landAt, sampleElevation } from '../apps/web/src/components/country-map/map/terrain.js';
import { roadPaths, treeDensity } from '../apps/web/src/components/country-map/map3d/campaign.js';
import { ARGENTINE_CITIES } from '../apps/web/src/components/country-map/map3d/cityData.js';
import { CONQUEST_MAP } from '../apps/web/src/components/country-map/palette.js';
import type { Point } from '../apps/web/src/components/country-map/map/rings.js';

const ORIGIN = { x: -40, y: -40 };
const CELL = 8;
const COLS = 60;
const ROWS = 115;
const OUTPUT = 'packages/game-engine/src/conquest/world/gridData.ts';
const LETTERS = 'abcdefghijklmnopqrstuvwx';

const terrain = getTerrain();
const cells = Array.from({ length: COLS * ROWS }, (_, cell) => cell);
const centre = (cell: number): Point => [
  ORIGIN.x + ((cell % COLS) + 0.5) * CELL,
  ORIGIN.y + (Math.floor(cell / COLS) + 0.5) * CELL,
];
const cellOf = ([x, y]: Point) =>
  Math.floor((y - ORIGIN.y) / CELL) * COLS + Math.floor((x - ORIGIN.x) / CELL);

/** Nine looks inside each cell, so a thin coast or valley is not decided by one point. */
const OFFSETS = [-0.33, 0, 0.33].map((share) => share * CELL);
function samples(cell: number): Point[] {
  const [x, y] = centre(cell);
  return OFFSETS.flatMap((dx) => OFFSETS.map((dy): Point => [x + dx, y + dy]));
}

const provinceRings = CONQUEST_PROVINCE_IDS.map((id) => ({
  id,
  rings: parseRings(CONQUEST_MAP.provinces.find((province) => province.id === id)!.d),
}));
const provinceAt = (point: Point) =>
  provinceRings.find(({ rings }) => rings.some((ring) => pointInRing(point, ring)))?.id ?? null;

function terrainOf(cell: number): string {
  const dry = samples(cell).filter(([x, y]) => landAt(terrain, x, y) > 0);
  if (dry.length < 4) return '~';
  const heights = dry.map(([x, y]) => sampleElevation(terrain, x, y));
  const mean = heights.reduce((sum, height) => sum + height, 0) / heights.length;
  const range = Math.max(...heights) - Math.min(...heights);
  if (mean > 4300) return '^';
  if (mean > 2400 || range > 1500) return 'm';
  if (range > 420 || mean > 1500) return 'h';
  const [lon, lat] = unproject(...centre(cell));
  return treeDensity(lon, lat, mean) > 0.24 ? 't' : '.';
}

const ground = cells.map(terrainOf);
const owner = cells.map((cell) => {
  if (ground[cell] === '~') return null;
  const votes = new Map<string, number>();
  for (const point of samples(cell)) {
    const id = provinceAt(point);
    if (id) votes.set(id, (votes.get(id) ?? 0) + 1);
  }
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
});

const taken = new Set<number>();
/** The closest free cell to a point of the globe, kept for that place alone. */
function claim(at: Point, accepts: (cell: number) => boolean): number {
  const [px, py] = project(...at);
  const reach = (cell: number) => Math.hypot(centre(cell)[0] - px, centre(cell)[1] - py);
  const cell = cells
    .filter((candidate) => !taken.has(candidate) && ground[candidate] !== '^' && accepts(candidate))
    .reduce((best, candidate) => (reach(candidate) < reach(best) ? candidate : best));
  taken.add(cell);
  return cell;
}

/** The federal capital is smaller than a cell: it takes the one over it. */
const capitalCell = claim(CAPITAL_CITIES['02']!, (cell) => ['02', '06'].includes(owner[cell] ?? ''));
owner[capitalCell] = '02';

const slug = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[^a-zA-Z ]/g, '')
    .toLowerCase()
    .replace(/ /g, '_');
const inProvince = (id: string) => (cell: number) => owner[cell] === id;
const cities = [
  ...CONQUEST_PROVINCE_IDS.map((id) => ({
    id,
    name: id === '02' ? 'Buenos Aires' : CAPITAL_NAMES[id]!,
    province: id,
    cell: id === '02' ? capitalCell : claim(CAPITAL_CITIES[id]!, inProvince(id)),
  })),
  ...ARGENTINE_CITIES.map(({ name, province, at }) => ({
    id: slug(name),
    name,
    province,
    cell: claim(at, inProvince(province)),
  })),
];

const roads = new Set(cities.map(({ cell }) => cell));
function pave([ax, ay]: Point, [bx, by]: Point) {
  const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 2);
  for (let step = 0; step <= steps; step++) {
    const cell = cellOf([ax + ((bx - ax) * step) / steps, ay + ((by - ay) * step) / steps]);
    if (ground[cell] !== '~' && ground[cell] !== '^') roads.add(cell);
  }
}
for (const [from, to] of roadPaths()) pave(from!, to!);
for (const neighbour of ['06', '82', '14']) pave(centre(capitalCell), project(...CAPITAL_CITIES[neighbour]!));

/** Real places where things happen that no city has: [id, kind, longitude, latitude]. */
const PLACES: readonly (readonly [string, string, number, number])[] = [
  ['campo_de_mayo', 'base', -58.9, -34.45],
  ['cordoba_base', 'base', -64.6, -31.5],
  ['comodoro_base', 'base', -67.9, -45.6],
  ['salta_base', 'base', -65.7, -24.9],
  ['neuquen_base', 'base', -70.0, -38.9],
  ['puerto_belgrano', 'naval', -62.0, -38.9],
  ['ushuaia_naval', 'naval', -67.8, -54.9],
  ['mar_del_plata_naval', 'naval', -57.6, -38.1],
  ['vaca_muerta', 'oil', -69.0, -38.4],
  ['san_jorge', 'oil', -68.6, -46.3],
  ['universidad_cordoba', 'university', -64.0, -31.8],
  ['universidad_la_plata', 'university', -57.8, -35.2],
  ['universidad_tucuman', 'university', -65.4, -26.9],
  ['universidad_cuyo', 'university', -68.6, -33.2],
  ['puerto_rosario', 'port', -60.7, -32.75],
  ['puerto_buenos_aires', 'port', -58.3, -34.8],
  ['puerto_bahia_blanca', 'port', -62.5, -38.7],
  ['muelle_madryn', 'port', -65.1, -42.6],
  ['basilica_lujan', 'shrine', -59.3, -34.6],
  ['basilica_itati', 'shrine', -58.24, -27.3],
  ['mezquita_palermo', 'shrine', -58.7, -34.8],
  ['paso_cristo_redentor', 'border', -69.9, -32.85],
  ['paso_la_quiaca', 'border', -65.6, -22.3],
  ['paso_iguazu', 'border', -54.6, -25.8],
  ['paso_clorinda', 'border', -57.8, -25.4],
  ['paso_gualeguaychu', 'border', -58.4, -33.0],
  ['paso_integracion', 'border', -69.6, -52.0],
  ['estancia_pampa', 'farm', -62.6, -35.6],
  ['estancia_santa_fe', 'farm', -61.6, -31.4],
  ['estancia_patagonia', 'farm', -69.8, -48.6],
  ['ingenio_tucuman', 'farm', -64.9, -26.3],
  ['algodonal_chaco', 'farm', -60.6, -26.6],
  ['yerbal_misiones', 'farm', -54.9, -26.7],
  ['vinedo_mendoza', 'farm', -68.2, -33.8],
  ['salar_jujuy', 'mine', -66.0, -23.6],
  ['mina_san_juan', 'mine', -69.3, -30.3],
];
const places = PLACES.map(([id, kind, lon, lat]) => {
  const cell = claim([lon, lat], (candidate) => owner[candidate] !== null);
  return { id, kind, province: owner[cell]!, cell };
});

/** The city an army has to reach to bend each bordering country: [nation, name, longitude, latitude]. */
const FOREIGN: readonly (readonly [string, string, number, number])[] = [
  ['cl', 'Santiago', -70.65, -33.45],
  ['uy', 'Montevideo', -56.15, -34.75],
  ['py', 'Asunción', -57.4, -25.2],
  ['bo', 'Tarija', -64.7, -21.55],
  ['br', 'Porto Alegre', -51.2, -30.05],
];
const foreignCities = FOREIGN.map(([nation, name, lon, lat]) => ({
  nation,
  name,
  cell: claim([lon, lat], (cell) => ground[cell] !== '~' && owner[cell] === null),
}));

const rowsOf = (marks: readonly string[]) =>
  Array.from({ length: ROWS }, (_, row) => marks.slice(row * COLS, (row + 1) * COLS).join(''));
const provinceMarks = cells.map((cell) => {
  const id = owner[cell];
  if (id) return LETTERS[CONQUEST_PROVINCE_IDS.indexOf(id)]!;
  return ground[cell] === '~' ? '~' : '-';
});
const quote = (value: string | number) => (typeof value === 'string' ? `'${value}'` : value);
const record = (row: Record<string, string | number>) =>
  `  { ${Object.entries(row)
    .map(([name, value]) => `${name}: ${quote(value)}`)
    .join(', ')} },`;
const list = (rows: readonly string[]) => `[\n${rows.join('\n')}\n];\n`;
const textRows = (marks: readonly string[]) => list(rowsOf(marks).map((row) => `  '${row}',`));

writeFileSync(
  OUTPUT,
  [
    '/** Written by scripts/build-campaign-grid.ts from the relief of the map: do not edit by hand. */',
    '',
    `export const GRID_COLS = ${COLS};`,
    `export const GRID_ROWS = ${ROWS};`,
    `/** Map units of a cell's side, and the map point of the grid's corner. */`,
    `export const GRID_CELL = ${CELL};`,
    `export const GRID_ORIGIN = { x: ${ORIGIN.x}, y: ${ORIGIN.y} } as const;`,
    '',
    '/** Sea ~, plain ., woods t, hills h, mountains m, peaks no one crosses ^. */',
    `export const TERRAIN_ROWS: readonly string[] = ${textRows(ground)}`,
    '/** One letter per province in the order of CONQUEST_PROVINCE_IDS; - is another country, ~ the sea. */',
    `export const PROVINCE_ROWS: readonly string[] = ${textRows(provinceMarks)}`,
    `export const ROAD_CELLS: readonly number[] = [${[...roads].sort((a, b) => a - b).join(', ')}];\n`,
    '/** The provincial capitals come first; their id is the province. */',
    `export const CITY_DATA = ${list(cities.map(record)).replace(/\];\n$/, '] as const;\n')}`,
    `export const PLACE_DATA = ${list(places.map(record)).replace(/\];\n$/, '] as const;\n')}`,
    '/** Where an army ends a war with each bordering country. */',
    `export const FOREIGN_CITY_DATA = ${list(foreignCities.map(record)).replace(/\];\n$/, '] as const;\n')}`,
  ].join('\n'),
);

const count = (mark: string) => ground.filter((value) => value === mark).length;
console.log(Object.fromEntries([...'~.thm^'].map((mark) => [mark, count(mark)])), { roads: roads.size });
if (process.argv.includes('--show'))
  console.log(
    rowsOf(ground)
      .map((row, i) => `${row} ${rowsOf(provinceMarks)[i]}`)
      .join('\n'),
  );
