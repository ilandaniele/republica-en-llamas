import { BoxGeometry, Frustum, Matrix4, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CAPITAL } from '@republica/game-engine';
import { SOUTH_AMERICA } from '../map/southAmerica.js';
import { HOME_DISTANCE, HOME_TARGET, MAX_DISTANCE, clampToContinent, viewDepth } from '../map3d/camera.js';
import { planCrowd, updateSites } from '../map3d/crowdPlan.js';
import type { MapModels } from '../map3d/models.js';
import { TOWN_NEAR, provinceSites } from '../map3d/settlements.js';
import { toWorld } from '../map3d/world.js';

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
    material: new MeshBasicMaterial(),
  } as unknown as MapModels;
  const sites = provinceSites('14', 0.8);
  const { position } = sites[0]!;

  const view = (plan: ReturnType<typeof planCrowd>, distance: number, away = 1) => {
    const camera = new PerspectiveCamera(40, 1, 0.01, 200);
    camera.position.copy(position).add(new Vector3(0, distance, 0.01));
    camera.lookAt(position.clone().setY(position.y + (away - 1) * 1000));
    camera.updateMatrixWorld();
    const matrix = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    return updateSites(plan, camera.position, new Frustum().setFromProjectionMatrix(matrix), 0, TOWN_NEAR);
  };

  it('details a town up close, simplifies it from afar and off screen', () => {
    const plan = planCrowd(sites, models);
    view(plan, 3);
    expect(plan.sites[0]!.isNear).toBe(true);
    view(plan, 3, 3);
    expect(plan.sites[0]!.isNear).toBe(false);
    view(plan, 3);
    view(plan, 30);
    expect(plan.sites[0]!.isNear).toBe(false);
  });

  it('does not switch back and forth at the edge, nor redraw a still view', () => {
    const plan = planCrowd(sites, models);
    view(plan, TOWN_NEAR * 0.99);
    expect(view(plan, TOWN_NEAR * 0.99)).toBe(false);
    view(plan, TOWN_NEAR * 1.03);
    expect(plan.sites[0]!.isNear).toBe(true);
  });

  it('has simple towns while the models load, and none where the capital marker stands', () => {
    const plan = planCrowd(sites, null);
    view(plan, 3);
    expect(plan.sites.every(({ isNear, far }) => !isNear && far.length > 0)).toBe(true);
    expect(provinceSites(CAPITAL, 1)).toEqual([]);
  });
});
