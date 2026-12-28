// Builds the countries of the world map from Natural Earth 1:10m, in the version with Argentina's view of its borders.
//   node scripts/build-world-map.mjs <ne_10m_admin_0_countries_arg.geojson>
// Plate carrée on the same grid as public/textures/earth.webp, so the shapes sit on the picture.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { ringArea, simplify } from './geometry.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'apps/web');
const TARGET = join(WEB, 'src/assets/world-map.json');
const EARTH = join(WEB, 'public/textures/earth.webp');
const WIDTH = 2048;
const HEIGHT = 1024;
const TOLERANCE = 0.55;
const MIN_ISLAND_AREA = 1.6;
/** The Earth from space is darker than the map around Argentina. */
const BRIGHTEN = 1.5;
const ICE = 'AQ';
// South America comes from build-south-america-map.mjs, French Guiana included: longitudes and latitudes.
const SCENERY = { west: -82, east: -34, south: -57, north: 13 };
const OVERSEAS = new Set(['FR', 'GB', 'NL']);

const project = ([lon, lat]) => [((lon + 180) / 360) * WIDTH, ((90 - lat) / 180) * HEIGHT];
const isInScenery = ([lon, lat]) =>
  lon > SCENERY.west && lon < SCENERY.east && lat > SCENERY.south && lat < SCENERY.north;
const round = (value) => Math.round(value * 10) / 10;

function pathOf(ring) {
  const points = ring.map(project);
  const middle = Math.floor(points.length / 2);
  const outline = [
    ...simplify(points.slice(0, middle + 1), TOLERANCE),
    ...simplify(points.slice(middle), TOLERANCE).slice(1, -1),
  ];
  let [x, y] = outline[0].map(round);
  let path = `M${x} ${y}l`;
  path += outline
    .slice(1)
    .map((point) => {
      const [nextX, nextY] = point.map(round);
      const step = `${round(nextX - x)} ${round(nextY - y)}`;
      [x, y] = [nextX, nextY];
      return step;
    })
    .join(' ');
  return `${path}z`;
}

const { data: earth, info } = await sharp(EARTH).removeAlpha().raw().toBuffer({ resolveWithObject: true });

function isInside(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[j];
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
}

/** The average colour of the ground of a country, seen from space. */
function groundOf(ring) {
  const xs = ring.map(([x]) => x);
  const ys = ring.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const step = Math.max(0.5, Math.sqrt(((right - left) * (bottom - top)) / 400));
  const sum = [0, 0, 0];
  let count = 0;
  for (let y = top; y <= bottom; y += step) {
    for (let x = left; x <= right; x += step) {
      if (!isInside(ring, x, y)) continue;
      const at = (Math.min(info.height - 1, Math.floor(y)) * info.width + Math.floor(x % info.width)) * 3;
      sum.forEach((_, i) => (sum[i] += earth[at + i]));
      count++;
    }
  }
  return `#${sum
    .map((total) =>
      Math.min(255, Math.round((total / (count || 1)) * BRIGHTEN))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

const { features } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const countries = {};
const grounds = {};
const sizes = {};
for (const { properties, geometry } of features) {
  const code = properties.ISO_A2_EH ?? properties.ISO_A2;
  if (code === ICE) continue;
  const id = code && code !== '-99' ? code.toLowerCase() : 'none';
  const all = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const polygons = all.filter(([[start]]) => !OVERSEAS.has(code) || !isInScenery(start));
  const largest = Math.max(...polygons.map(([outer]) => ringArea(outer.map(project))));
  const kept = polygons.filter(([outer]) => {
    const area = ringArea(outer.map(project));
    return area >= MIN_ISLAND_AREA || area === largest;
  });
  const main = polygons.map(([outer]) => outer.map(project)).find((ring) => ringArea(ring) === largest);
  if (main && id !== 'none' && largest > (sizes[id] ?? 0)) {
    sizes[id] = largest;
    grounds[id] = groundOf(main);
  }
  countries[id] = (countries[id] ?? '') + kept.map(([outer]) => pathOf(outer)).join('');
}

writeFileSync(TARGET, `${JSON.stringify({ width: WIDTH, height: HEIGHT, grounds, countries })}\n`);
console.log(Object.keys(countries).length, 'countries');
