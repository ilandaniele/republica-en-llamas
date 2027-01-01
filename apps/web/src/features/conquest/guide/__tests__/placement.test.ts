import { describe, expect, it } from 'vitest';
import { placeBeside } from '../placement.js';
import type { Box, Placement } from '../placement.js';

const CARD = { width: 400, height: 150 };
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const PHONE_CARD = { width: 366, height: 170 };

/** The point of the screen the arrow comes out of, along the side it points to. */
const arrowAt = (place: Placement) =>
  place.side === 'above' || place.side === 'below' ? place.left + place.arrow : place.top + place.arrow;

describe('where the tutorial card goes', () => {
  it('points down at the funds in the lower right corner', () => {
    const funds: Box = { left: 1130, top: 840, width: 300, height: 48 };
    const place = placeBeside(funds, CARD, DESK);
    expect(place.side).toBe('above');
    expect(place.top + CARD.height).toBeLessThan(funds.top);
    expect(place.left + CARD.width).toBeLessThanOrEqual(DESK.width);
    expect(arrowAt(place)).toBe(1280);
  });

  it('points up at the figures of the country', () => {
    const place = placeBeside({ left: 800, top: 5, width: 630, height: 44 }, CARD, DESK);
    expect(place.side).toBe('below');
    expect(place.top).toBeGreaterThan(49);
  });

  it('stands outside the panel on the left instead of over it', () => {
    const endTurn: Box = { left: 24, top: 700, width: 370, height: 70 };
    const place = placeBeside(endTurn, CARD, DESK);
    expect(place.side).toBe('right');
    expect(place.left).toBeGreaterThan(394);
    expect(arrowAt(place)).toBe(735);
  });

  it('fits a phone and keeps the arrow on the button', () => {
    const endTurn: Box = { left: 200, top: 720, width: 180, height: 52 };
    const place = placeBeside(endTurn, PHONE_CARD, PHONE);
    expect(place.side).toBe('above');
    expect(place.left).toBe(12);
    expect(arrowAt(place)).toBe(290);
  });
});
