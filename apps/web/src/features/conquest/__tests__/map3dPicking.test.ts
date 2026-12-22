import { describe, expect, it } from 'vitest';
import { troopsAt } from '../../../components/country-map/map3d/troopPicking.js';
import type { TroopMarker } from '../../../components/country-map/map3d/troopPicking.js';

function marker(id: string, x: number, y: number, counted = true): TroopMarker {
  return { id, foot: { x, y }, badge: { x, y: y - 12, width: 22, height: 19 }, counted };
}

describe('3D map: tapping troops', () => {
  const troops = [marker('50', 100, 100), marker('46', 100, 60)];

  it('gives the troops a finger-sized target over their own province', () => {
    for (const [x, y] of [
      [100, 100],
      [79, 95],
      [121, 95],
      [100, 121],
    ] as const)
      expect(troopsAt({ x, y }, '50', troops)).toBe('50');
    expect(troopsAt({ x: 100, y: 123 }, '50', troops)).toBeNull();
  });

  it('never takes a tap that lands on a neighbour', () => {
    expect(troopsAt({ x: 115, y: 100 }, '74', troops)).toBeNull();
    expect(troopsAt({ x: 100, y: 78 }, '46', troops)).toBe('46');
  });

  it('picks the troops whose visible count was tapped, whatever is under it', () => {
    expect(troopsAt({ x: 108, y: 90 }, '74', troops)).toBe('50');
    expect(troopsAt({ x: 108, y: 90 }, '74', [marker('50', 100, 100, false)])).toBeNull();
  });

  it('takes taps on the sea, for the closest troops within reach', () => {
    expect(troopsAt({ x: 112, y: 72 }, null, troops)).toBe('46');
    expect(troopsAt({ x: 200, y: 100 }, null, troops)).toBeNull();
  });
});
