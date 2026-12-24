import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CHARACTERS,
  applyWorldAction,
  createConquestGame,
  endConquestTurn,
  parseConquestSave,
} from '../../conquest/index.js';
import type { ConquestLogEntry, ConquestState } from '../../conquest/index.js';
import { simulateWorld } from '../../conquest/world/simulation.js';
import { answered, civilianGame } from './helpers.js';

const starring = (character: string): ConquestState => civilianGame(3, { character });
const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));

describe('who the player can be', () => {
  it('has different people in the three groups', () => {
    expect(new Set(CONQUEST_CHARACTERS.map(({ id }) => id)).size).toBe(CONQUEST_CHARACTERS.length);
    const groups = new Set(CONQUEST_CHARACTERS.map(({ group }) => group));
    expect([...groups].sort()).toEqual(['civilian', 'figure', 'president']);
  });

  it.each(CONQUEST_CHARACTERS.map(({ id }) => id))('starts as %s and the save can be read back', (id) => {
    const game = starring(id);
    expect(game.character).toBe(id);
    expect(reload(game)?.game.character).toBe(id);
  });

  it('gives a president the government, an official their seat and a civilian nothing', () => {
    expect(starring('massa').player).toMatchObject({ office: 'presidente', party: 'pj', home: '02' });
    expect(starring('massa').presidency).toBeDefined();
    const governor = starring('governor');
    expect(governor.player.party).toBe(governor.provinces['14']!.governor);
    expect(starring('neighbour').player).toMatchObject({ office: 'civilian', party: null });
    expect(starring('family').household).toBeDefined();
  });

  it('refuses somebody it does not know', () => {
    expect(() => createConquestGame(1, { playerName: 'Vera', home: '14', character: 'nobody' })).toThrow();
    expect(reload({ ...starring('worker'), character: 'nobody' })).toBeNull();
  });
});

describe('a story without a last turn', () => {
  it('goes on past the old limits', () => {
    const late: ConquestState = { ...answered(civilianGame()), turn: 200 };
    const next = endConquestTurn(late);
    expect(next.turn).toBe(201);
    expect(next.isOver).toBe(false);
  });

  it('forgets the last turn of an older living world, and keeps it in a classic game', () => {
    expect(reload(civilianGame(1, { turnLimit: 60 }))!.game.turnLimit).toBeUndefined();
    const classic = createConquestGame(1, { playerName: 'Vera', home: '14' });
    expect(reload(classic)!.game.turnLimit).toBe(40);
  });

  it('ends when the player retires', () => {
    const retired = applyWorldAction(civilianGame(), { type: 'retire' });
    expect(retired).toMatchObject({ isOver: true, player: { status: 'finished' } });
    expect(applyWorldAction(retired, { type: 'retire' })).toBe(retired);
  });

  it('keeps the recent news and every election won', () => {
    const won: ConquestLogEntry = {
      kind: 'election',
      turn: 1,
      office: 'concejal',
      won: true,
    } as ConquestLogEntry;
    const news = Array.from({ length: 300 }, (_, i): ConquestLogEntry => ({
      kind: 'world',
      turn: i + 1,
      news: 'robbed',
      province: '14',
    }));
    const next = endConquestTurn({ ...answered(civilianGame()), turn: 301, log: [won, ...news] });
    expect(next.log.length).toBeLessThan(140);
    expect(next.log).toContainEqual(won);
  });

  it('still fits in its save after hundreds of turns', () => {
    const last = simulateWorld(4, { character: 'milei', turnLimit: 300 });
    const text = JSON.stringify(last);
    expect(text.length).toBeLessThan(60_000);
    expect(parseConquestSave(JSON.parse(text))).not.toBeNull();
  });
});
