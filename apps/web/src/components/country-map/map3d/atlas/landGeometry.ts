import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from 'three';
import type { AtlasCountry } from '../../atlas/atlas.js';
import type { AtlasShapes } from '../../atlas/atlasShapes.js';
import { PIN_SHAPES } from '../../atlas/nationMarks.js';
import { unproject } from '../../map/geography.js';
import type { MapNation } from '../../world/mapWorld.js';
import { toWorld } from '../world.js';

/** Enough to stand out of the waves from any distance. */
const LAND_HEIGHT = 0.03;
const EDGE_HEIGHT = 0.05;
const TINT = 0.55;

const drawn = (atlas: AtlasShapes) => atlas.countries.filter(({ isScenery }) => !isScenery);

/** The land of the world outside South America, flat, on the grid of the picture of the Earth. */
export function createLand(atlas: AtlasShapes): BufferGeometry {
  const positions: number[] = [];
  const places: number[] = [];
  const faces: number[] = [];
  for (const ring of drawn(atlas).flatMap(({ rings }) => rings)) {
    const start = positions.length / 3;
    for (const [x, y] of ring) {
      const [wx, wz] = toWorld(x, y);
      const [lon, lat] = unproject(x, y);
      positions.push(wx, LAND_HEIGHT, wz);
      places.push((lon + 180) / 360, (lat + 90) / 180);
    }
    const outline = ring.map(([x, y]) => new Vector2(x, -y));
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, [])) {
      const isUp = ShapeUtils.area([outline[a!]!, outline[b!]!, outline[c!]!]) > 0;
      faces.push(start + a!, start + (isUp ? b! : c!), start + (isUp ? c! : b!));
    }
  }
  const count = positions.length / 3;
  const ups = new Float32Array(count * 3).map((_, i) => (i % 3 === 1 ? 1 : 0));
  return new BufferGeometry()
    .setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    .setAttribute('normal', new BufferAttribute(ups, 3))
    .setAttribute('uv', new BufferAttribute(new Float32Array(places), 2))
    .setAttribute('color', new BufferAttribute(new Float32Array(count * 3).fill(1), 3))
    .setIndex(faces);
}

const WHITE = new Color(1, 1, 1);

/** Colours each country by how it stands with Argentina; the neutral ones keep the colours of their land. */
export function paintNations(land: BufferGeometry, atlas: AtlasShapes, nations: readonly MapNation[]) {
  const marks = new Map(nations.map(({ id, mark }) => [id, mark]));
  const colors = land.getAttribute('color') as BufferAttribute;
  let vertex = 0;
  for (const { id, rings } of drawn(atlas)) {
    const mark = marks.get(id) ?? 'neutral';
    const { r, g, b } =
      mark === 'neutral'
        ? WHITE
        : WHITE.clone().lerp(new Color(PIN_SHAPES[mark].color), TINT).multiplyScalar(1.5);
    const count = rings.reduce((sum, ring) => sum + ring.length, 0);
    for (let i = 0; i < count; i++) colors.setXYZ(vertex++, r, g, b);
  }
  colors.needsUpdate = true;
}

const segmentsOf = ({ rings }: AtlasCountry) =>
  rings.flatMap((ring) =>
    ring
      .flatMap((point, i) => [point, ring[(i + 1) % ring.length]!])
      .flatMap(([x, y]) => {
        const [wx, wz] = toWorld(x, y);
        return [wx, EDGE_HEIGHT, wz];
      }),
  );

/** Coasts and borders. */
export function createEdges(atlas: AtlasShapes): BufferGeometry {
  const positions = new Float32Array(drawn(atlas).flatMap(segmentsOf));
  return new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3));
}
