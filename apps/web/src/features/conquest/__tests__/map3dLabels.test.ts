import { describe, expect, it } from 'vitest';
import { CAPITAL } from '@republica/game-engine';
import { CONQUEST_MAP } from '../palette.js';
import { CAPITAL_CALLOUT_SVG, anchor3d, parseRings, troopAnchor } from '../map3d/geometry.js';
import { badgeSize, labelRank, visibleLabels } from '../map3d/labelLayout.js';
import type { LabelCandidate } from '../map3d/labelLayout.js';

const viewport = { width: 800, height: 600 };

function label(id: string, x: number, y: number, overrides: Partial<LabelCandidate> = {}): LabelCandidate {
  return { id, x, y, depth: 0.5, width: 22, height: 19, forced: false, rank: 1, ...overrides };
}

function insideRing(x: number, y: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

describe('3D troop label layout', () => {
  it('keeps every label that does not overlap another', () => {
    const labels = [label('a', 100, 100), label('b', 200, 100), label('c', 100, 200)];
    expect(visibleLabels(labels, viewport)).toEqual(new Set(['a', 'b', 'c']));
  });

  it('hides the less important of two overlapping labels', () => {
    const labels = [label('small', 100, 100, { rank: 2 }), label('big', 110, 104, { rank: 9 })];
    expect(visibleLabels(labels, viewport)).toEqual(new Set(['big']));
  });

  it('always shows forced labels, even over a more important one', () => {
    const labels = [
      label('army', 100, 100, { rank: labelRank(true, 30) }),
      label('selected', 105, 100, { forced: true }),
      label('hovered', 95, 102, { forced: true }),
    ];
    expect(visibleLabels(labels, viewport)).toEqual(new Set(['selected', 'hovered']));
  });

  it('ranks provinces the player commands above bigger foreign armies', () => {
    expect(labelRank(true, 1)).toBeGreaterThan(labelRank(false, 999));
    expect(labelRank(false, 8)).toBeGreaterThan(labelRank(false, 3));
  });

  it('breaks ties by province id so the layout never flickers', () => {
    const labels = [label('90', 100, 100), label('86', 104, 100)];
    expect(visibleLabels(labels, viewport)).toEqual(new Set(['86']));
    expect(visibleLabels([...labels].reverse(), viewport)).toEqual(new Set(['86']));
  });

  it('drops labels off screen or behind the camera', () => {
    const labels = [label('left', -5, 100), label('behind', 300, 300, { depth: 1.2 }), label('ok', 400, 300)];
    expect(visibleLabels(labels, viewport)).toEqual(new Set(['ok']));
  });

  it('widens the badge for long counts', () => {
    expect(badgeSize(5).width).toBe(22);
    expect(badgeSize(1234).width).toBeGreaterThan(badgeSize(12).width);
  });
});

describe('CABA troop callout', () => {
  const rings = CONQUEST_MAP.provinces.flatMap((province) => parseRings(province.d));
  const onLand = (x: number, y: number) => rings.some((ring) => insideRing(x, y, ring));

  it('stands offshore, with room for the pawns, close to CABA', () => {
    const { x, y } = CAPITAL_CALLOUT_SVG;
    const plinthRadius = 10;
    for (let step = 0; step < 16; step++) {
      const angle = (step / 16) * Math.PI * 2;
      expect(onLand(x + Math.cos(angle) * plinthRadius, y + Math.sin(angle) * plinthRadius)).toBe(false);
    }
    expect(onLand(x, y)).toBe(false);
    expect(troopAnchor(CAPITAL, 0.3).distanceTo(anchor3d(CAPITAL, 0.3))).toBeLessThan(0.7);
  });

  it('keeps every other army on its own province', () => {
    expect(troopAnchor('14', 0.3)).toEqual(anchor3d('14', 0.3));
  });
});
