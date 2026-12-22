import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { ForceUnits } from '@republica/game-engine';
import { CAPITAL } from '@republica/game-engine';
import { MAP_PROVINCES } from '../../../components/country-map/palette.js';
import { cityAnchor, neighbourCitySpots } from '../../../components/country-map/map3d/campaign.js';
import type { CrowdSite } from '../../../components/country-map/map3d/crowdPlan.js';
import { troopFigures } from '../../../components/country-map/map3d/garrison.js';
import { troopAnchor } from '../../../components/country-map/map3d/anchors.js';
import { neighbourGeometry, provinceGeometry } from '../../../components/country-map/map3d/geometry.js';
import { groundAt } from '../../../components/country-map/map3d/ground.js';
import { marchRoute } from '../../../components/country-map/map3d/marchRoute.js';
import { standOn } from '../../../components/country-map/map3d/placement.js';
import {
  landmarkSites,
  quaySites,
  trafficSites,
  treeSites,
} from '../../../components/country-map/map3d/sceneSites.js';
import { citySite, provinceSites } from '../../../components/country-map/map3d/settlements.js';
import { MIN_FACTOR } from '../../../components/country-map/map3d/zoomScale.js';

/** A tenth of a person's height on the map. */
const TOLERANCE = 0.002;
/** Depth of the foundations under every town block, at the size it has up close. */
const FOUNDATIONS = 0.08 * MIN_FACTOR;
const SIZE = 0.5;
const provinces = [...MAP_PROVINCES.keys()];

const surfaces = [...provinces.map(provinceGeometry), neighbourGeometry()].map((geometry) => {
  const top = geometry.clone();
  top.setDrawRange(0, geometry.groups[0]!.count);
  return new Mesh(top, new MeshBasicMaterial());
});
const raycaster = new Raycaster();
const DOWN = new Vector3(0, -1, 0);

/** What a ray from the sky hits first: the surface the player sees, found without the sampler under test. */
function drawnY(x: number, z: number): number | undefined {
  raycaster.set(new Vector3(x, 50, z), DOWN);
  return raycaster.intersectObjects(surfaces)[0]?.point.y;
}

function gapUnder({ x, y, z }: Vector3): number {
  const surface = drawnY(x, z);
  return surface === undefined ? Infinity : y - surface;
}

const everyNth = <T>(items: readonly T[], step: number) => items.filter((_, index) => index % step === 0);

/** Casting rays at the whole continent takes a while on a slow machine. */
const TIMEOUT = 30_000;

describe('Ground props of the 3D map', { timeout: TIMEOUT }, () => {
  it('stand on the surface that is drawn', () => {
    const homesteads = provinces.flatMap((id) => provinceSites(id, SIZE)).filter(({ zoom }) => !zoom);
    const sites: CrowdSite[] = [
      ...homesteads,
      ...landmarkSites(),
      ...quaySites(),
      ...trafficSites(),
      ...everyNth(treeSites(), 15),
    ];
    expect(sites.length).toBeGreaterThan(100);
    for (const { position, props } of sites) {
      expect(Math.abs(gapUnder(position))).toBeLessThan(TOLERANCE);
      for (const { matrix } of props) expect(new Vector3().setFromMatrixPosition(matrix).length()).toBe(0);
    }
  });

  it('build towns whose foundations reach the ground at every corner', () => {
    const towns = [
      ...provinces.flatMap((id) => provinceSites(id, SIZE)).filter(({ zoom }) => zoom),
      ...neighbourCitySpots().map(citySite),
    ];
    for (const { position, props } of towns) {
      for (const { matrix } of everyNth(
        props.filter(({ isGround }) => isGround),
        3,
      )) {
        for (const [dx, dz] of [
          [0, 0],
          [-0.05, -0.05],
          [0.05, 0.05],
        ] as const) {
          const corner = new Vector3(dx, 0, dz).applyMatrix4(matrix).multiplyScalar(MIN_FACTOR).add(position);
          const gap = gapUnder(corner);
          const isSeam = dx !== 0 && gap === Infinity;
          if (isSeam) continue;
          expect(gap).toBeGreaterThan(-TOLERANCE);
          expect(gap).toBeLessThan(FOUNDATIONS);
        }
      }
    }
  });

  it('keep every figure of a garrison on the ground at any zoom, leaning with it', () => {
    const units: ForceUnits = { army: 12, gendarmerie: 6, police: 6, rebels: 4 };
    for (const id of provinces.filter((province) => province !== CAPITAL)) {
      const base = troopAnchor(id, 0);
      for (const scale of [1, MIN_FACTOR]) {
        for (const figure of troopFigures(units)) {
          const matrix = standOn(groundAt, base, scale, figure);
          const feet = new Vector3().setFromMatrixPosition(matrix).multiplyScalar(scale).add(base);
          expect(Math.abs(gapUnder(feet))).toBeLessThan(TOLERANCE);
          const up = new Vector3().setFromMatrixColumn(matrix, 1).normalize();
          expect(up.dot(groundAt(feet.x, feet.z).normal)).toBeCloseTo(1, 4);
        }
      }
    }
  });

  it('march over the ground instead of through the air', () => {
    const route = marchRoute('14', '90', null);
    for (let t = 0; t <= 1; t += 0.05) {
      const gap = gapUnder(route.at(t).point);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThan(0.01);
    }
    expect(gapUnder(cityAnchor('14'))).toBeLessThan(TOLERANCE);
  });
});
