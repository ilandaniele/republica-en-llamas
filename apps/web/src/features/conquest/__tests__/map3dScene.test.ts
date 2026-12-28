import {
  BoxGeometry,
  Frustum,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  Vector3,
} from 'three';
import { describe, expect, it } from 'vitest';
import { SOUTH_AMERICA } from '../../../components/country-map/map/southAmerica.js';
import {
  HOME_DISTANCE,
  HOME_TARGET,
  MAX_DISTANCE,
  clampToContinent,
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

describe('3D map camera', () => {
  it('leaves the home view alone and lets the player pan over the whole continent', () => {
    expect(clampToContinent(HOME_TARGET, HOME_DISTANCE)).toEqual(HOME_TARGET);
    for (const [x, y] of SOUTH_AMERICA.rings.flat()) {
      const [wx, wz] = toWorld(x, y);
      const target = new Vector3(wx, 0, wz);
      expect(clampToContinent(target, 5).distanceTo(target)).toBeLessThan(1e-6);
    }
  });

  it('ends every zoom out on the same view of the continent', () => {
    const south = clampToContinent(new Vector3(0, 0, 8), MAX_DISTANCE);
    const north = clampToContinent(new Vector3(5, 0, -20), MAX_DISTANCE);
    expect(south.distanceTo(north)).toBeLessThan(1e-6);
  });

  it('keeps the map before the fog and beyond the near plane at any distance', () => {
    for (const distance of [0.9, 5, HOME_DISTANCE, MAX_DISTANCE]) {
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

  const view = (plan: ReturnType<typeof planCrowd>, distance: number, away = 1) => {
    const camera = new PerspectiveCamera(40, 1, 0.01, 200);
    camera.position.copy(position).add(new Vector3(0, distance, 0.01));
    camera.lookAt(position.clone().setY(position.y + (away - 1) * 1000));
    camera.updateMatrixWorld();
    const matrix = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    return updateSites(plan, camera.position, new Frustum().setFromProjectionMatrix(matrix), TOWN_NEAR);
  };

  it('details a town up close, simplifies it from afar and leaves it out off screen', () => {
    const plan = planCrowd(sites, models);
    view(plan, 3);
    expect(plan.sites[0]!.level).toBe(1);
    view(plan, FULL_DETAIL / 2);
    expect(plan.sites[0]!.level).toBe(2);
    view(plan, 3, 3);
    expect(plan.sites[0]!.level).toBe(UNSEEN);
    view(plan, 3);
    view(plan, 30);
    expect(plan.sites[0]!.level).toBe(0);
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
    const [close, home, continent] = [5, HOME_DISTANCE, MAX_DISTANCE].map(drawn);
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
    for (let distance = TOWN_NEAR * 1.2; distance < MAX_DISTANCE; distance *= 1.02) {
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
    expect(plan.sites.every(({ level, levels }) => level === 0 && levels[0]!.length > 0)).toBe(true);
  });
});
