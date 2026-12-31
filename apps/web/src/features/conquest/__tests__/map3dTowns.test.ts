import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import type { Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';
import { CAPITAL, PLACES } from '@republica/game-engine';
import { CAPITAL_CITIES } from '../../../components/country-map/map/capitals.js';
import { cellSpot } from '../../../components/country-map/map3d/world/cells.js';
import { getTerrain, landAt } from '../../../components/country-map/map/terrain.js';
import {
  argentineCitySpots,
  neighbourCitySpots,
  trafficSpots,
} from '../../../components/country-map/map3d/campaign.js';
import { groundAt } from '../../../components/country-map/map3d/ground.js';
import { MODEL_NAMES, lightGeometry } from '../../../components/country-map/map3d/models.js';
import { provinceRegion } from '../../../components/country-map/map3d/regions.js';
import { BLOCK, headed } from '../../../components/country-map/map3d/townLayout.js';
import {
  PLACE_REACH,
  cityTown,
  provinceTown,
  townBase,
} from '../../../components/country-map/map3d/townPlan.js';
import { isInRiver } from '../../../components/country-map/map3d/waterways.js';
import { toMap } from '../../../components/country-map/map3d/world.js';
import { BUILDING_FACTOR, MIN_FACTOR } from '../../../components/country-map/map3d/zoomScale.js';

const spot = (matrix: Matrix4) => new Vector3().setFromMatrixPosition(matrix);
const town = (id: string, size: number) => provinceTown(id, size, provinceRegion(id));

const isStadium = (model: string) => model.startsWith('stadium');

/** Every town of the map with the blocks it covers, as far apart as they are ever drawn. */
function allTowns() {
  const plans = [
    ...Object.keys(CAPITAL_CITIES).map((id) => ({ base: townBase(id), plan: town(id, 0.4) })),
    ...[...argentineCitySpots(), ...neighbourCitySpots()].map((city) => ({
      base: city.position,
      plan: cityTown(city),
    })),
  ];
  return plans.map(({ base, plan }) => ({
    plan,
    blocks: [...plan.streets, ...plan.suburbs.map(({ matrix }) => matrix)].map((matrix) =>
      spot(matrix).multiplyScalar(BUILDING_FACTOR).add(base),
    ),
  }));
}

describe('3D towns', () => {
  it('lay out one building per paved block, four blocks per stadium and suburbs around them', () => {
    for (const [id, size] of [
      ['14', 0.5],
      ['94', 0.05],
      [CAPITAL, 0.4],
    ] as const) {
      const { pieces, suburbs, streets, turn } = town(id, size);
      const stadiums = pieces.filter(({ model }) => isStadium(model)).length;
      expect(streets).toHaveLength(pieces.length + stadiums * 3);
      const cells = [...streets, ...suburbs.map(({ matrix }) => matrix)].map((matrix) => {
        const { x, z } = spot(matrix).divideScalar(BLOCK);
        return headed([x, z], -turn).map(Math.round).join();
      });
      expect(new Set(cells).size).toBe(cells.length);
    }
  });

  it('grow with the province and seat its government at the centre', () => {
    expect(town('14', 0.8).pieces.length).toBeGreaterThan(town('14', 0.1).pieces.length);
    expect(town('14', 0.5).pieces[0]!.model).toBe('statehouse');
    expect(spot(town('14', 0.5).pieces[0]!.matrix).setY(0).length()).toBe(0);
  });

  it('look different from one another', () => {
    const towns = allTowns().map(({ plan }) => plan);
    const looks = towns.map(({ turn, pieces }) => `${turn} ${pieces.map(({ model }) => model).join()}`);
    expect(new Set(looks).size).toBe(looks.length);
    const stadiums = towns.flatMap(({ pieces }) => pieces.map(({ model }) => model).filter(isStadium));
    expect(new Set(stadiums).size).toBeGreaterThanOrEqual(5);
  });

  it('leave clear the bases, ports and universities of the map', () => {
    const places = PLACES.map(({ cell }) => cellSpot(cell));
    const blocks = allTowns().flatMap((town) => town.blocks);
    const crowded = places.filter((place) =>
      blocks.some((block) => Math.hypot(block.x - place.x, block.z - place.z) < PLACE_REACH),
    );
    expect(crowded).toHaveLength(0);
  });

  it('never build on one another', () => {
    const towns = allTowns();
    const touching = towns.flatMap(({ blocks }, index) =>
      towns
        .slice(index + 1)
        .filter((other) =>
          blocks.some((a) =>
            other.blocks.some((b) => Math.hypot(a.x - b.x, a.z - b.z) < BLOCK * BUILDING_FACTOR),
          ),
        ),
    );
    expect(touching).toHaveLength(0);
  });

  it('keep Buenos Aires out of the river and off the avenue of its monuments', () => {
    const base = townBase(CAPITAL);
    const blocks = town(CAPITAL, 0.4).pieces.map(({ matrix }) => spot(matrix));
    expect(blocks.length).toBeGreaterThan(15);
    for (const { x, z } of blocks) {
      const [mapX, mapY] = toMap(base.x + x * MIN_FACTOR, base.z + z * MIN_FACTOR);
      expect(landAt(getTerrain(), mapX, mapY)).not.toBe(0);
      if (Math.abs(x) < BLOCK * 2.4) expect(Math.abs(z)).toBeGreaterThan(BLOCK / 2);
    }
  });

  it.each(['82', '30', '18', '22'])('keep the capital of province %s off its river, on the ground', (id) => {
    const base = townBase(id);
    const { pieces, suburbs, streets } = town(id, 0.4);
    for (const { x, z } of [...pieces, ...suburbs].slice(1).map(({ matrix }) => spot(matrix)))
      expect(isInRiver(...toMap(base.x + x * MIN_FACTOR, base.z + z * MIN_FACTOR))).toBe(false);
    for (const { x, y, z } of streets.map(spot)) {
      const { y: ground } = groundAt(base.x + x * MIN_FACTOR, base.z + z * MIN_FACTOR);
      expect(Math.abs(base.y + y * MIN_FACTOR - ground)).toBeLessThan(0.012);
    }
  });

  it('send traffic along the roads, always over land', () => {
    const spots = trafficSpots();
    expect(spots.length).toBeGreaterThan(10);
    for (const { position } of spots)
      expect(landAt(getTerrain(), ...toMap(position.x, position.z))).not.toBe(0);
  });
});

/** Models that reach under the ground on purpose: foundations, rocks, a quay wall in the water, a dam's spillway. */
const FOUNDED = {
  street: 0.0801,
  crane: 0.0126,
  islet: 0.0126,
  suburb: 0.0126,
  quinta: 0.0126,
  lighthouse: 0.0095,
  grove: 0.0104,
  firs: 0.0104,
  dam: 0.0051,
} as Record<string, number>;
const HUB_CENTRED = ['windmill_rotor', 'wind_rotor'];

/** Lowest vertex of a GLB, which its header states. */
function lowestVertex(dataUrl: string): number {
  const bytes = Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(',') + 1)), (byte) => byte.charCodeAt(0));
  const headerLength = new DataView(bytes.buffer).getUint32(12, true);
  const header = new TextDecoder().decode(bytes.subarray(20, 20 + headerLength));
  const { accessors, meshes } = JSON.parse(header) as {
    accessors: { min: number[] }[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  };
  return accessors[meshes[0]!.primitives[0]!.attributes.POSITION]!.min[1]! / 32767;
}

describe('Blender models', () => {
  it('stand on their origin: wheels, feet and floors at height zero', () => {
    const files = import.meta.glob<string>('../../../../public/models/*.glb', {
      query: '?url&inline',
      import: 'default',
      eager: true,
    });
    for (const [path, glb] of Object.entries(files)) {
      const name = path.split('/').at(-1)!.replace('.glb', '');
      if (HUB_CENTRED.includes(name)) continue;
      const lowest = lowestVertex(glb);
      expect(lowest, name).toBeLessThan(0.0005);
      expect(lowest, name).toBeGreaterThan(-(FOUNDED[name] ?? 0.0025));
    }
  });

  it('are all on disk, with none left over', () => {
    const files = Object.keys(import.meta.glob('../../../../public/models/*.glb', { query: '?url' }));
    expect(files.map((file) => file.split('/').at(-1)!.replace('.glb', '')).sort()).toEqual(
      [...MODEL_NAMES].sort(),
    );
  });

  it('have a light version that shares their vertices', () => {
    const full = new BufferGeometry();
    full.setAttribute('position', new BufferAttribute(new Float32Array(18), 3));
    full.setIndex([0, 1, 2, 3, 4, 5]);
    expect(lightGeometry(full)).toBe(full);
    full.userData.core = 3;
    const light = lightGeometry(full);
    expect(light.drawRange.count).toBe(3);
    expect(light.attributes.position).toBe(full.attributes.position);
    expect(light.index).toBe(full.index);
  });
});
