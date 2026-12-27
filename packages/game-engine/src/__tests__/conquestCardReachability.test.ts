import { describe, expect, it } from 'vitest';
import { playPath } from '../conquest/pathSimulation.js';
import type { SimulatedStart } from '../conquest/pathSimulation.js';
import {
  CONQUEST_CARDS,
  CONQUEST_SCENARIOS,
  CONQUEST_TRADES,
  ERA_CARDS,
  TRADE_CARDS,
  conquestYear,
  createConquestGame,
} from '../index.js';
import type { ConquestPath, ConquestState, ScenarioId } from '../index.js';

const SEEDS = Array.from({ length: 12 }, (_, index) => index + 1);

/** Every card dealt in whole games played by the rules, from a given start. */
function dealt(path: ConquestPath, start?: SimulatedStart, seeds = SEEDS): Set<string> {
  const games = seeds.map((seed) => playPath(seed, path, start));
  return new Set(games.flatMap(({ log }) => log.flatMap((e) => (e.kind === 'event' ? [e.cardId] : []))));
}

const eraCards = (start: Parameters<typeof createConquestGame>[1], change: Partial<ConquestState> = {}) => {
  const game = { ...createConquestGame(1, start), ...change };
  return ERA_CARDS.filter((card) => card.weight(game) > 0).map(({ id }) => id);
};

describe('trade cards', () => {
  it.each(CONQUEST_TRADES)(
    '%s: deals all its cards in ordinary games, and nobody else sees them',
    (trade) => {
      const own = TRADE_CARDS.filter(
        ({ weight }) =>
          weight({
            ...createConquestGame(1, { playerName: 'Ana', home: '14' }),
            player: {
              ...createConquestGame(1, { playerName: 'Ana', home: '14' }).player,
              path: trade,
              rank: 5,
            },
          }) > 0,
      ).map(({ id }) => id);
      expect(own.length).toBeGreaterThanOrEqual(3);
      const seen = dealt(trade);
      expect(own.filter((id) => !seen.has(id))).toEqual([]);
      expect(TRADE_CARDS.filter(({ id }) => seen.has(id) && !own.includes(id))).toEqual([]);
    },
  );

  it('always leave an answer that a player with no money can give', () => {
    const paidOnly = CONQUEST_CARDS.filter(({ choices }) => choices.every(({ funds = 0 }) => funds < 0));
    expect(paidOnly.map(({ id }) => id)).toEqual([]);
  });

  it('are not dealt to a player without a trade', () => {
    const seen = dealt('none');
    expect(TRADE_CARDS.filter(({ id }) => seen.has(id))).toEqual([]);
  });
});

describe('era cards', () => {
  it('can all be dealt in the era they belong to', () => {
    const eras = Object.keys(CONQUEST_SCENARIOS) as ScenarioId[];
    const seen = new Set(eras.flatMap((scenarioId) => [...dealt('none', { scenarioId })]));
    expect(ERA_CARDS.filter(({ id }) => !seen.has(id)).map(({ id }) => id)).toEqual([]);
  });

  it('stay out of the wrong era', () => {
    const base = { playerName: 'Ana', home: '14' };
    expect(eraCards(base)).toEqual(expect.arrayContaining(['era_token', 'era_fake_video', 'era_riders']));
    expect(eraCards(base)).not.toContain('era_one_to_one');
    expect([...eraCards({ ...base, scenarioId: 'convertibilidad' })].sort()).toEqual([
      'era_last_train',
      'era_one_to_one',
      'era_white_tent',
    ]);
    const junta = eraCards({ ...base, scenarioId: 'malvinas_1982' });
    expect(junta).toContain('era_concert_raid');
    const democracy = { turn: 5 };
    const later = createConquestGame(1, { ...base, scenarioId: 'malvinas_1982' });
    expect(conquestYear({ ...later, ...democracy })).toBe(1984);
    expect(eraCards({ ...base, scenarioId: 'malvinas_1982' }, democracy)).not.toContain('era_concert_raid');
  });

  it('give every era something of its own time from the first years', () => {
    for (const scenarioId of Object.keys(CONQUEST_SCENARIOS) as ScenarioId[]) {
      const start = { playerName: 'Ana', home: '14', scenarioId };
      const early = [1, 3, 5].flatMap((turn) => eraCards(start, { turn }));
      expect(early.length, scenarioId).toBeGreaterThan(0);
    }
  });

  it('are left out of online matches, which have no national politics', () => {
    const { politics: _politics, ...online } = createConquestGame(1, { playerName: 'Ana', home: '14' });
    expect(ERA_CARDS.every((card) => card.weight(online) === 0)).toBe(true);
  });
});
