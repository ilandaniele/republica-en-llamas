// Builds the Conquest mode map from the attributed Georef/IGN provincial geometry.
//   node scripts/build-conquest-map.mjs
// Outputs simplified SVG paths for the web and a province adjacency table for the engine.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'art/geography/argentina-provincias.geojson');
const MAP_TARGET = join(ROOT, 'apps/web/src/assets/argentina-conquest-map.json');
const ADJACENCY_TARGET = join(ROOT, 'packages/game-engine/src/conquest/adjacency.ts');

const WIDTH = 400;
const PADDING = 8;
const SIMPLIFY_TOLERANCE = 0.55;
const MIN_ISLAND_AREA = 1.5;
const BORDER_DISTANCE = 0.03;
const MIN_BORDER_CONTACTS = 6;
const SAMPLE_STEP = 0.05;
// Provinces separated only by sea that the game treats as neighbours.
const SEA_LINKS = [['78', '94']];

const COS_LAT = Math.cos((38 * Math.PI) / 180);

function keepPolygon(polygon) {
  const ring = polygon[0];
  const maxLat = Math.max(...ring.map((point) => point[1]));
  const minLon = Math.min(...ring.map((point) => point[0]));
  // Drops the Antarctic sector and the distant South Atlantic islands; keeps Malvinas.
  return maxLat > -56 && minLon < -55;
}

function polygonsOf(feature) {
  const { type, coordinates } = feature.geometry;
  const polygons = type === 'Polygon' ? [coordinates] : coordinates;
  return polygons.filter(keepPolygon);
}

function ringArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area) / 2;
}

function simplify(points, tolerance) {
  if (points.length < 4) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop();
    let maxDistance = 0;
    let index = -1;
    for (let i = start + 1; i < end; i++) {
      const distance = segmentDistance(points[i], points[start], points[end]);
      if (distance > maxDistance) {
        maxDistance = distance;
        index = i;
      }
    }
    if (maxDistance > tolerance && index > 0) {
      keep[index] = 1;
      stack.push([start, index], [index, end]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function segmentDistance([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function bounds(features) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const feature of features) {
    for (const polygon of polygonsOf(feature)) {
      for (const [lon, lat] of polygon[0]) {
        minX = Math.min(minX, lon * COS_LAT);
        maxX = Math.max(maxX, lon * COS_LAT);
        minY = Math.min(minY, -lat);
        maxY = Math.max(maxY, -lat);
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

function buildProjection(features) {
  const box = bounds(features);
  const scale = (WIDTH - PADDING * 2) / (box.maxX - box.minX);
  const height = Math.ceil((box.maxY - box.minY) * scale + PADDING * 2);
  const project = ([lon, lat]) => [
    (lon * COS_LAT - box.minX) * scale + PADDING,
    (-lat - box.minY) * scale + PADDING,
  ];
  return { project, height };
}

const round = (value) => Math.round(value * 10) / 10;

function boxOf(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

const inside = ([x, y], box) => x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY;

// Badge position: the official centroid, unless it falls outside the main landmass (Tierra del Fuego).
function anchorFor(feature, project, mainland) {
  const centroid = project([feature.properties.centroide.lon, feature.properties.centroide.lat]);
  const box = boxOf(mainland);
  const [cx, cy] = inside(centroid, box) ? centroid : [(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2];
  return { cx: round(cx), cy: round(cy) };
}

function pathFor(feature, project) {
  const parts = [];
  const kept = [];
  for (const polygon of polygonsOf(feature)) {
    polygon.forEach((ring, ringIndex) => {
      const projected = ring.map(project);
      if (ringArea(projected) < MIN_ISLAND_AREA && !(ringIndex === 0 && parts.length === 0)) return;
      const points = simplify(projected, SIMPLIFY_TOLERANCE);
      if (points.length < 3) return;
      kept.push(points);
      parts.push(`M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`);
    });
  }
  const box = boxOf(kept.flat());
  const mainland = kept.reduce((best, ring) => (ringArea(ring) > ringArea(best) ? ring : best));
  const bbox = [box.minX, box.minY, box.maxX - box.minX, box.maxY - box.minY].map(round);
  return { d: parts.join(''), bbox, ...anchorFor(feature, project, mainland) };
}

function segmentsOf(feature) {
  const segments = [];
  for (const polygon of polygonsOf(feature)) {
    for (const ring of polygon) {
      for (let i = 0; i < ring.length - 1; i++) segments.push([ring[i], ring[i + 1]]);
    }
  }
  return segments;
}

function cellKey(x, y) {
  return `${Math.floor(x / 0.1)},${Math.floor(y / 0.1)}`;
}

function segmentIndex(segments) {
  const index = new Map();
  for (const segment of segments) {
    const [[x1, y1], [x2, y2]] = segment;
    for (let x = Math.floor(Math.min(x1, x2) / 0.1) - 1; x <= Math.floor(Math.max(x1, x2) / 0.1) + 1; x++) {
      for (let y = Math.floor(Math.min(y1, y2) / 0.1) - 1; y <= Math.floor(Math.max(y1, y2) / 0.1) + 1; y++) {
        const key = `${x},${y}`;
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(segment);
      }
    }
  }
  return index;
}

// Samples the outline every SAMPLE_STEP degrees so long straight borders count as much as winding ones.
function* samples(ring) {
  for (let i = 0; i < ring.length - 1; i++) {
    const [[x1, y1], [x2, y2]] = [ring[i], ring[i + 1]];
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / SAMPLE_STEP));
    for (let s = 0; s < steps; s++) yield [x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps];
  }
}

function contacts(featureA, indexB) {
  let count = 0;
  for (const polygon of polygonsOf(featureA)) {
    for (const point of samples(polygon[0])) {
      const nearby = indexB.get(cellKey(point[0], point[1])) ?? [];
      if (nearby.some(([a, b]) => segmentDistance(point, a, b) < BORDER_DISTANCE)) count++;
    }
  }
  return count;
}

function buildAdjacency(features) {
  const ids = features.map((feature) => feature.properties.id);
  const indexes = features.map((feature) => segmentIndex(segmentsOf(feature)));
  const adjacency = Object.fromEntries(ids.map((id) => [id, new Set()]));
  features.forEach((featureA, a) => {
    features.forEach((_, b) => {
      if (a >= b) return;
      const touching = contacts(featureA, indexes[b]) + contacts(features[b], indexes[a]);
      if (touching >= MIN_BORDER_CONTACTS) {
        adjacency[ids[a]].add(ids[b]);
        adjacency[ids[b]].add(ids[a]);
      }
    });
  });
  for (const [a, b] of SEA_LINKS) {
    adjacency[a].add(b);
    adjacency[b].add(a);
  }
  return Object.fromEntries(
    Object.entries(adjacency)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([id, neighbours]) => [id, [...neighbours].sort()]),
  );
}

function main() {
  const features = JSON.parse(readFileSync(SOURCE, 'utf8')).features;
  if (features.length !== 24) throw new Error('Expected 24 jurisdictions');
  features.sort((a, b) => a.properties.id.localeCompare(b.properties.id));
  const { project, height } = buildProjection(features);
  const provinces = features.map((feature) => ({ id: feature.properties.id, ...pathFor(feature, project) }));
  writeFileSync(MAP_TARGET, `${JSON.stringify({ width: WIDTH, height, provinces })}\n`);

  const adjacency = buildAdjacency(features);
  const lines = Object.entries(adjacency).map(
    ([id, list]) => `  '${id}': [${list.map((n) => `'${n}'`).join(', ')}],`,
  );
  writeFileSync(
    ADJACENCY_TARGET,
    [
      '// Generated by scripts/build-conquest-map.mjs from the Georef/IGN geometry. Do not edit by hand.',
      'export const CONQUEST_ADJACENCY: Record<string, readonly string[]> = {',
      ...lines,
      '};',
      '',
    ].join('\n'),
  );
  console.log(`map ${WIDTH}x${height}, ${JSON.stringify(provinces).length} bytes`);
  for (const [id, list] of Object.entries(adjacency)) console.log(id, list.join(' '));
}

main();
