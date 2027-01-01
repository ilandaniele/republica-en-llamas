import {
  BoxGeometry,
  Frustum,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  Vector3,
} from 'three';
import { describe, expect, it } from 'vitest';
import { project } from '../../../components/country-map/map/geography.js';
import { SOUTH_AMERICA } from '../../../components/country-map/map/southAmerica.js';
import {
  HOME_DISTANCE,
  FIELD_OF_VIEW,
  HOME_TARGET,
  WORLD_CENTRE,
  clampToWorld,
  farthestFor,
  viewDepth,
} from '../../../components/country-map/map3d/camera.js';
import {
  FULL_DETAIL,
  UNSEEN,
  fillLayers,
  planCrowd,
  presence,
  updateSites,
} from '../../../components/country-map/map3d/crowdPlan.js';
import { FAR_GEOMETRY } from '../../../components/country-map/map3d/farModels.js';
import type { MapModels } from '../../../components/country-map/map3d/models.js';
import { townNear, provinceSites } from '../../../components/country-map/map3d/settlements.js';
import { toWorld } from '../../../components/country-map/map3d/world.js';

const FARTHEST = farthestFor(16 / 9);

describe('3D map camera', () => {
  it('leaves the home view alone and lets the player pan over the whole continent', () => {
    expect(clampToWorld(HOME_TARGET, HOME_DISTANCE, FARTHEST)).toEqual(HOME_TARGET);
    for (const [x, y] of SOUTH_AMERICA.rings.flat()) {
      const [wx, wz] = toWorld(x, y);
      const target = new Vector3(wx, 0, wz);
      expect(clampToWorld(target, 5, FARTHEST).distanceTo(target)).toBeLessThan(1e-6);
    }
  });

  it('ends every zoom out on the same view of the world', () => {
    const south = clampToWorld(new Vector3(0, 0, 8), FARTHEST, FARTHEST);
    const north = clampToWorld(new Vector3(5, 0, -20), FARTHEST, FARTHEST);
    expect(south.distanceTo(north)).toBeLessThan(1e-6);
  });

  it.each([16 / 9, 1, 9 / 19.5])('fits the whole world on a screen of shape %f', (aspect) => {
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, aspect, 1, 2000);
    camera.position.set(WORLD_CENTRE.x, farthestFor(aspect), WORLD_CENTRE.z);
    camera.up.set(0, 0, -1);
    camera.lookAt(WORLD_CENTRE);
    camera.updateMatrixWorld();
    for (const [lon, lat] of [
      [-180, 84],
      [180, -60],
    ] as const) {
      const [x, z] = toWorld(...project(lon, lat));
      const seen = new Vector3(x, 0, z).project(camera);
      expect(Math.max(Math.abs(seen.x), Math.abs(seen.y))).toBeLessThanOrEqual(1.001);
    }
  });

  it('keeps the map before the fog and beyond the near plane at any distance', () => {
    for (const distance of [0.9, 5, HOME_DISTANCE, FARTHEST]) {
      const { near, fogNear } = viewDepth(distance);
      expect(near).toBeLessThan(distance / 4);
      expect(fogNear).toBeGreaterThan(distance);
    }
  });
});

describe('3D map crowds', () => {
  const geometry = new BoxGeometry();
  geometry.computeBoundingBox();
  geometry.setAttribute('color', geometry.attributes.normal!.clone());
  const models = {
    geometry: new Proxy({}, { get: () => geometry }),
    light: new Proxy({}, { get: () => geometry }),
    material: new MeshBasicMaterial(),
  } as unknown as MapModels;
  const TOWN_NEAR = townNear();
  const sites = provinceSites('14', 0.8);
  const { position } = sites[0]!;

  const view = (plan: ReturnType<typeof planCrowd>, distance: number, away = 1, over = position) => {
    const camera = new PerspectiveCamera(40, 1, 0.01, 200);
    camera.position.copy(over).add(new Vector3(0, distance, 0.01));
    camera.lookAt(over.clone().setY(over.y + (away - 1) * 1000));
    camera.updateMatrixWorld();
    const matrix = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    return updateSites(plan, camera.position, new Frustum().setFromProjectionMatrix(matrix));
  };

  it('details a town up close, and simplifies it from afar', () => {
    const plan = planCrowd(sites, models);
    view(plan, 3);
    expect(plan.sites[0]!.level).toBe(1);
    view(plan, FULL_DETAIL / 2);
    expect(plan.sites[0]!.level).toBe(2);
    view(plan, 30);
    expect(plan.sites[0]!.level).toBe(0);
  });

  it('draws again only when something is missing, and then leaves out what is off screen', () => {
    const away = provinceSites('94', 0.8);
    const plan = planCrowd([...sites, ...away], models);
    view(plan, 3);
    expect(view(plan, 3, 3)).toBe(false);
    expect(plan.sites[0]!.level).toBe(1);
    expect(view(plan, 3, 1, away[0]!.position)).toBe(true);
    expect(plan.sites[0]!.level).toBe(UNSEEN);
  });

  it('keeps low houses out of the reflections of the water, but not towers nor distant shapes', () => {
    const house = new BoxGeometry(0.1, 0.03, 0.1).translate(0, 0.015, 0);
    house.computeBoundingBox();
    house.setAttribute('color', house.attributes.normal!.clone());
    const either = new Proxy({}, { get: (_, name) => (name === 'tower' ? geometry : house) });
    const mixed = { ...models, geometry: either, light: either } as unknown as MapModels;
    const props = (['house', 'tower'] as const).map((model) => ({ model, matrix: new Matrix4() }));
    const { layers } = planCrowd([{ position, zoom: false, near: TOWN_NEAR, props }], mixed);
    const lowOf = (wanted: BoxGeometry) => layers.find((layer) => layer.geometry === wanted)!.isLow;
    expect([lowOf(house), lowOf(geometry), layers.find(({ isSolid }) => !isSolid)!.isLow]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('has what is about to enter the picture already drawn', () => {
    const town = sites[0]!;
    const { reach, top } = planCrowd([town], models).sites[0]!;
    const halfView = MathUtils.degToRad(20);
    const radius = Math.max(reach, top) + top * 1.5;
    const outside = 3 * Math.tan(halfView) + radius / Math.cos(halfView) + 0.05;
    const next = { ...town, position: position.clone().setX(position.x + outside) };
    const alone = planCrowd([next], models);
    expect(view(alone, 3)).toBe(false);
    const plan = planCrowd([town, next], models);
    view(plan, 3);
    expect(plan.sites[1]!.level).toBe(1);
  });

  it('does not switch back and forth at the edge, nor redraw a still view', () => {
    const plan = planCrowd(sites, models);
    view(plan, TOWN_NEAR * 0.99);
    expect(view(plan, TOWN_NEAR * 0.99)).toBe(false);
    view(plan, TOWN_NEAR * 1.03);
    expect(plan.sites[0]!.level).toBe(1);
  });

  /** Buildings and marks drawn at a distance, and the added size of the buildings. */
  const drawn = (distance: number) => {
    const plan = planCrowd(sites.slice(0, 1), models);
    const meshes = plan.layers.map(
      ({ geometry, material, capacity }) => new InstancedMesh(geometry, material, capacity),
    );
    view(plan, distance);
    fillLayers(plan, meshes);
    const marks = meshes.filter((mesh) => mesh.geometry === FAR_GEOMETRY.mark);
    const buildings = meshes.filter((mesh) => mesh.geometry !== FAR_GEOMETRY.mark);
    const total = (list: InstancedMesh[]) => list.reduce((sum, { count }) => sum + count, 0);
    const placement = new Matrix4();
    const sizes = buildings.flatMap((mesh) =>
      Array.from({ length: mesh.count }, (_, index) => {
        mesh.getMatrixAt(index, placement);
        return placement.getMaxScaleOnAxis();
      }),
    );
    return { marks: total(marks), buildings: total(buildings), bulk: sizes.reduce((sum, s) => sum + s, 0) };
  };

  it('thins a town out as the camera leaves, down to a mark on the whole continent', () => {
    const [close, home, continent] = [5, HOME_DISTANCE, FARTHEST].map(drawn);
    expect(close!.marks).toBe(0);
    expect(home!.marks).toBe(0);
    expect(home!.buildings).toBeGreaterThan(0);
    expect(home!.bulk).toBeLessThan(close!.bulk * 0.7);
    expect(continent!.buildings).toBe(0);
    expect(continent!.marks).toBeGreaterThan(0);
  });

  it('always shows a town, and never makes it jump between two steps of the zoom', () => {
    let last = drawn(TOWN_NEAR * 1.2);
    const start = last.bulk;
    for (let distance = TOWN_NEAR * 1.2; distance < FARTHEST; distance *= 1.02) {
      const now = drawn(distance);
      expect(now.buildings + now.marks).toBeGreaterThan(0);
      expect(Math.abs(now.bulk - last.bulk)).toBeLessThan(start * 0.1);
      last = now;
    }
  });

  it('fades props in either direction', () => {
    expect([10, 15, 20].map((distance) => presence([10, 20], distance))).toEqual([1, 0.5, 0]);
    expect([20, 15, 10].map((distance) => presence([20, 10], distance))).toEqual([1, 0.5, 0]);
  });

  it('has simple towns while the models load', () => {
    const plan = planCrowd(sites, null);
    view(plan, 3);
    expect(plan.sites[0]!.level).toBe(0);
    expect(plan.sites.every(({ level, levels }) => level <= 0 && levels[0]!.length > 0)).toBe(true);
  });
});
