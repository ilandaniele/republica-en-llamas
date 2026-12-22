// Builds the scenery around Argentina on the Conquest maps: the rest of South America from Natural Earth 1:50m.
//   node scripts/build-south-america-map.mjs
// Same projection as build-conquest-map.mjs. Countries share their border lines ("arcs"), as in TopoJSON.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ringArea, simplify } from './geometry.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'art/geography/south-america-50m.json');
const TARGET = join(ROOT, 'apps/web/src/assets/south-america-map.json');

const COS_LAT = Math.cos((38 * Math.PI) / 180);
const MIN_X = -57.97126323816598;
const MIN_Y = 21.780857;
const SCALE = 24.451701416898914;
const PADDING = 8;

const COAST_TOLERANCE = 0.9;
const RIVER_TOLERANCE = 1;
const MIN_ISLAND_AREA = 8;
const MIN_RIVER_LENGTH = 12;
const MAJOR_RIVER_RANK = 3;
// How far the neighbours run under Argentina, so its provinces, from another source, hide the seam.
const TUCK = 3;
// Downstream of this latitude the Parana is hand traced along the province borders (geography.ts).
const TRACED_PARANA_LATITUDE = -24.07;

const project = ([lon, lat]) => [(lon * COS_LAT - MIN_X) * SCALE + PADDING, (-lat - MIN_Y) * SCALE + PADDING];
const round = (value) => Math.round(value * 10) / 10;
const keyOf = ([x, y]) => `${x},${y}`;

const source = JSON.parse(readFileSync(SOURCE, 'utf8'));

function decodeArc(deltas) {
  const { scale, translate } = source.transform;
  let x = 0;
  let y = 0;
  const points = deltas.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return project([x * scale[0] + translate[0], y * scale[1] + translate[1]]);
  });
  const closed = keyOf(points[0]) === keyOf(points.at(-1));
  if (!closed) return simplify(points, COAST_TOLERANCE);
  const middle = Math.floor(points.length / 2);
  const halves = [points.slice(0, middle + 1), points.slice(middle)];
  const [first, second] = halves.map((half) => simplify(half, COAST_TOLERANCE));
  return [...first, ...second.slice(1)];
}

const arcs = source.arcs.map(decodeArc);
const indexOf = (reference) => (reference < 0 ? ~reference : reference);
const ringPoints = (ring) =>
  ring.flatMap((reference) => {
    const points = reference < 0 ? [...arcs[~reference]].reverse() : arcs[reference];
    return points.slice(0, -1);
  });

const { ARG: argentina, ...neighbours } = source.countries;
const usedBy = (rings) => new Set(rings.flat().map(indexOf));
const argentineArcs = usedBy(argentina);
const neighbourArcs = usedBy(Object.values(neighbours).flat());
const sharedPoints = new Set(
  [...argentineArcs].filter((arc) => neighbourArcs.has(arc)).flatMap((arc) => arcs[arc].map(keyOf)),
);

// Every point shared with Argentina, moved into it along the bisector of its border.
function tuckedPoints() {
  const moved = new Map();
  for (const ring of argentina) {
    const points = ringPoints(ring);
    const clockwise = points.reduce((sum, [x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      return sum + x1 * y2 - x2 * y1;
    }, 0);
    points.forEach((point, i) => {
      if (!sharedPoints.has(keyOf(point))) return;
      const [px, py] = points.at(i - 1);
      const [nx, ny] = points[(i + 1) % points.length];
      const length = Math.hypot(nx - px, ny - py) || 1;
      const inward = (Math.sign(clockwise) * TUCK) / length;
      moved.set(keyOf(point), [point[0] - (ny - py) * inward, point[1] + (nx - px) * inward]);
    });
  }
  return moved;
}

const kept = Object.entries(neighbours).map(([id, rings]) => [
  id,
  rings.filter((ring) => ringArea(ringPoints(ring)) >= MIN_ISLAND_AREA),
]);
const order = [...usedBy(kept.flatMap(([, rings]) => rings))];
const position = new Map(order.map((arc, i) => [arc, i]));
const renumber = (reference) => (reference < 0 ? ~position.get(~reference) : position.get(reference));
const tucked = tuckedPoints();
const flatten = (points) => points.flatMap(([x, y]) => [round(x), round(y)]);

const owners = kept.flatMap(([, rings]) => [...usedBy(rings)]);
const borders = order.filter((arc) => owners.filter((owner) => owner === arc).length > 1);

const lineLength = (points) =>
  points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);

const rivers = source.rivers
  .map(({ name, rank, points }) => ({
    major: rank <= MAJOR_RIVER_RANK,
    points: (name === 'Paraná' ? points.filter(([, lat]) => lat > TRACED_PARANA_LATITUDE) : points).map(
      project,
    ),
  }))
  .filter(({ points }) => points.length > 1 && lineLength(points) >= MIN_RIVER_LENGTH)
  .map(({ major, points }) => ({ major, points: flatten(simplify(points, RIVER_TOLERANCE)) }));

const output = {
  arcs: order.map((arc) => flatten(arcs[arc].map((point) => tucked.get(keyOf(point)) ?? point))),
  countries: Object.fromEntries(kept.map(([id, rings]) => [id, rings.map((ring) => ring.map(renumber))])),
  borders: borders.map((arc) => position.get(arc)),
  rivers,
};
writeFileSync(TARGET, `${JSON.stringify(output)}\n`);
const count = output.arcs.reduce((sum, arc) => sum + arc.length / 2, 0);
console.log(`${kept.length} countries, ${output.arcs.length} arcs, ${count} points, ${rivers.length} rivers`);
