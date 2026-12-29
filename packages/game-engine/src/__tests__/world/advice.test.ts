import { describe, expect, it } from 'vitest';
import { availableActions, capitalCell } from '../../conquest/index.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const CIVILIAN = rich(answered(civilianGame()));

describe('the actions the guide can choose from', () => {
  it('names each one once, with an id that is safe to send', () => {
    for (const game of [CIVILIAN, rich(presidentGame())]) {
      const ids = availableActions(game);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeLessThanOrEqual(80);
      for (const id of ids) expect(id).toMatch(/^[a-z_]+(:[a-z0-9_]+)?$/);
    }
  });

  it('offers what can be done now', () => {
    expect(availableActions(CIVILIAN)).toEqual(expect.arrayContaining(['fundraise', 'join_party:ucr']));
    expect(availableActions(CIVILIAN)).not.toContain('decree:curfew');
    expect(availableActions(rich(presidentGame()))).toEqual(
      expect.arrayContaining(['decree:curfew', 'bill:privatizations']),
    );
  });

  it('leaves only the end of the turn when no actions are left', () => {
    expect(availableActions({ ...CIVILIAN, actionPoints: 0 })).toEqual(['end_turn']);
  });

  it('is empty with a card on the table or a game that ended', () => {
    const withCard = withWorldPart(CIVILIAN, { cards: [{ id: 'robbery', cell: capitalCell('14') }] });
    expect(availableActions(withCard)).toEqual([]);
    expect(availableActions({ ...CIVILIAN, isOver: true })).toEqual([]);
  });
});
