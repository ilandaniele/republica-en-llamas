import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { MAP_PROVINCES } from '../../../components/country-map/palette.js';
import { argentineCitySpots } from '../../../components/country-map/map3d/campaign.js';
import { MAX_TILT } from '../../../components/country-map/map3d/camera.js';
import { neighbourGeometry, provinceGeometry } from '../../../components/country-map/map3d/geometry.js';
import { groundAt } from '../../../components/country-map/map3d/ground.js';
import { HIGHEST_LAND, isBehindLand } from '../../../components/country-map/map3d/occlusion.js';
import { treeSites } from '../../../components/country-map/map3d/sceneSites.js';

const provinces = [...MAP_PROVINCES.keys()];
const surfaces = [...provinces.map(provinceGeometry), neighbourGeometry()].map((geometry) => {
  const top = geometry.clone();
  top.setDrawRange(0, geometry.groups[0]!.count);
  return new Mesh(top, new MeshBasicMaterial({ side: DoubleSide }));
});
const raycaster = new Raycaster();

/** Whether the drawn land hides a point, found without the sampler under test. */
function isHiddenByDrawing(point: Vector3, camera: Vector3): boolean {
  const sight = point.clone().sub(camera);
  raycaster.set(camera, sight.clone().normalize());
  raycaster.far = sight.length();
  return raycaster.intersectObjects(surfaces).length > 0;
}

const REACH = 0.1;
const TOP = 0.08;
const cities = provinces.flatMap((id) => argentineCitySpots(id).map(({ position }) => position));
const spots = [
  ...cities,
  ...treeSites()
    .filter((_, index) => index % 12 === 0)
    .map(({ position }) => position),
].map((position) => ({ position, reach: REACH, top: TOP }));

/** Cameras around some towns, `tilt` radians from looking straight down. */
const camerasAt = (tilt: number, distance: number) =>
  cities
    .filter((_, index) => index % 3 === 0)
    .flatMap((city) =>
      [0, 1, 2, 3].map((quarter) => {
        const heading = (quarter * Math.PI) / 2;
        const out = Math.sin(tilt) * distance;
        return new Vector3(Math.sin(heading) * out, Math.cos(tilt) * distance, Math.cos(heading) * out).add(
          city,
        );
      }),
    )
    .filter(({ x, y, z }) => y > groundAt(x, z).y);

describe('What the mountains of the 3D map hide', { timeout: 60_000 }, () => {
  const hidden = camerasAt(MAX_TILT, 2).flatMap((camera) =>
    spots.filter((spot) => isBehindLand(spot, camera)).map(({ position }) => ({ camera, position })),
  );

  it('leaves out places behind the Andes when the camera is low', () => {
    expect(hidden.length).toBeGreaterThan(100);
  });

  it('never leaves out a place whose top can be seen', () => {
    const step = Math.ceil(hidden.length / 400);
    const seen = hidden
      .filter((_, index) => index % step === 0)
      .filter(({ camera, position }) => !isHiddenByDrawing(position.clone().setY(position.y + TOP), camera));
    expect(seen).toEqual([]);
  });

  it('hides nothing from straight above', () => {
    for (const camera of camerasAt(0, 6)) {
      expect(spots.some((spot) => isBehindLand(spot, camera))).toBe(false);
    }
  });

  it('knows how high the land goes', () => {
    const heights = surfaces.map(({ geometry }) => {
      geometry.computeBoundingBox();
      return geometry.boundingBox!.max.y;
    });
    expect(Math.max(...heights)).toBeLessThan(HIGHEST_LAND);
  });
});
