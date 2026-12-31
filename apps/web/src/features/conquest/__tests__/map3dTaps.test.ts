import { describe, expect, it, vi } from 'vitest';
import { CITIES } from '@republica/game-engine';
import { gapToTown, townSpot } from '../../../components/country-map/map3d/world/townSpots.js';
import { gaitOf, isWalker } from '../../../components/country-map/map3d/world/gait.js';
import { marchSeconds } from '../../../components/country-map/map3d/world/march.js';
import { nearestTarget } from '../../../components/country-map/world/mapWorld.js';
import type { MapPiece, MapTown } from '../../../components/country-map/world/mapWorld.js';

const SIZES = Object.fromEntries(
  CITIES.filter(({ id, province }) => id === province).map(({ id }) => [id, 0.5]),
);
const CORDOBA = CITIES.find(({ id }) => id === '14')!;

describe('taps on the 3D map', () => {
  const pieces = [{ id: 'hero' }] as unknown as MapPiece[];
  const towns: MapTown[] = [CORDOBA];
  const tap = (piece: number, town: number) => {
    const world = { pieces, towns, onPiece: vi.fn(), onTown: vi.fn() };
    nearestTarget(world, { piece: () => piece, town: () => town })?.(true);
    return { piece: world.onPiece.mock.calls, town: world.onTown.mock.calls };
  };

  it('pick the closest of a piece and a town, and the piece when both are under it', () => {
    expect(tap(10, 0)).toEqual({ piece: [], town: [[CORDOBA, true]] });
    expect(tap(0, 0)).toEqual({ piece: [['hero', true]], town: [] });
  });

  it('pick nothing far from everything', () => {
    expect(tap(80, 60)).toEqual({ piece: [], town: [] });
  });

  it('find every city where it is drawn, as large as its houses reach', () => {
    for (const city of CITIES) {
      const spot = townSpot(city, SIZES);
      expect(spot, city.name).not.toBeNull();
      expect(gapToTown(spot!, spot!.blocks[0]!), city.name).toBe(0);
      const away = spot!.middle.clone().setX(spot!.middle.x + spot!.reach * 3);
      expect(gapToTown(spot!, away), city.name).toBeGreaterThan(0);
    }
  });
});

describe('the walk of the player', () => {
  it('takes longer than the march of a column', () => {
    expect(marchSeconds(8, true)).toBeGreaterThan(marchSeconds(8) * 2);
    expect(marchSeconds(60, true)).toBeLessThan(9);
  });

  it('moves the legs with the ground covered and comes to a stop', () => {
    expect(isWalker('soldier')).toBe(false);
    const gait = gaitOf('hero');
    expect(gait.isMoving()).toBe(false);
    gait.step(0.01, 1 / 60, 1);
    expect(gait.isMoving()).toBe(true);
    for (let frame = 0; frame < 30; frame++) gait.step(0, 1 / 60, 1);
    expect(gait.isMoving()).toBe(false);
  });
});
