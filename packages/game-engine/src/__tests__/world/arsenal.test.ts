import { describe, expect, it } from 'vitest';
import {
  FIELD_UNITS,
  GEAR,
  NATIONS,
  argentineUnit,
  argentineUnits,
  arsenalOf,
} from '../../conquest/index.js';
import { placeUnit } from '../../conquest/world/state.js';
import { capitalCell } from '../../conquest/world/grid.js';
import { civilianGame, withWorldPart } from './helpers.js';

describe('armies of the world', () => {
  it('has one for every country of the game', () => {
    expect(NATIONS.filter(({ id }) => !arsenalOf(id)).map(({ id }) => id)).toEqual([]);
  });

  it('is written in full', () => {
    for (const { id } of NATIONS) {
      const arsenal = arsenalOf(id)!;
      expect(arsenal.army.trim(), id).not.toBe('');
      for (const kind of GEAR) expect(arsenal[kind], `${id} ${kind}`).not.toBe('');
      expect(arsenal.army.length, id).toBeLessThanOrEqual(45);
    }
  });
});

describe('the names of Argentine units', () => {
  it('are different within each kind, and say what they carry', () => {
    for (const type of FIELD_UNITS) {
      const units = argentineUnits(type);
      expect(new Set(units.map(({ name }) => name)).size, type).toBe(units.length);
      expect(
        units.every(({ gear }) => !!gear),
        type,
      ).toBe(true);
    }
  });

  it('go to each unit in turn, and a fallen one leaves its name free', () => {
    const empty = withWorldPart(civilianGame(), { units: [] });
    const place = (state: typeof empty) =>
      placeUnit(state, capitalCell('14'), { type: 'infantry', side: 'state' });
    const three = place(place(place(empty)));
    expect(three.world!.units.map(({ badge }) => badge)).toEqual([0, 1, 2]);
    expect(argentineUnit(three.world!.units[2]!)!.name).toContain('Patricios');
    const [first, , last] = three.world!.units;
    const refilled = place(withWorldPart(three, { units: [first!, last!] }));
    expect(refilled.world!.units.at(-1)!.badge).toBe(1);
  });

  it('are missing in units saved before they had one', () => {
    expect(argentineUnit({ type: 'infantry' })).toBeUndefined();
  });
});
