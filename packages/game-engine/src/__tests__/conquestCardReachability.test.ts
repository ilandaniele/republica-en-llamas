import { describe, expect, it } from 'vitest';
import { playPath } from '../conquest/pathSimulation.js';
import type { SimulatedStart } from '../conquest/pathSimulation.js';
import { ERA_CARDS, TRADE_CARDS, conquestYear, createConquestGame } from '../index.js';
import type { ConquestPath, ConquestState, ConquestTrade } from '../index.js';

const SEEDS = Array.from({ length: 12 }, (_, index) => index + 1);
const NEW_TRADES: readonly ConquestTrade[] = [
  'doctor',
  'teacher',
  'union',
  'journalist',
  'athlete',
  'influencer',
];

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
  it.each(NEW_TRADES)('%s: deals all its cards in ordinary games, and nobody else sees them', (trade) => {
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
  });

  it('are not dealt to a player without one of the new trades', () => {
    const seen = dealt('worker');
    expect(TRADE_CARDS.filter(({ id }) => seen.has(id))).toEqual([]);
  });
});

describe('era cards', () => {
  it('can all be dealt in the era they belong to', () => {
    const seen = new Set(
      (['malvinas_1982', 'hiperinflacion_1989', 'corralito_2001', 'libertad_avanza_2023'] as const).flatMap(
        (scenarioId) => [...dealt('none', { scenarioId }, [...SEEDS, ...SEEDS.map((seed) => seed + 12)])],
      ),
    );
    expect(ERA_CARDS.filter(({ id }) => !seen.has(id)).map(({ id }) => id)).toEqual([]);
  });

  it('stay out of the wrong era', () => {
    const base = { playerName: 'Ana', home: '14' };
    const today = eraCards(base);
    expect(today).toEqual(['era_token', 'era_fake_video', 'era_riders']);
    expect(eraCards({ ...base, scenarioId: 'convertibilidad' })).toEqual([]);
    const junta = eraCards({ ...base, scenarioId: 'malvinas_1982' });
    expect(junta).toContain('era_concert_raid');
    const democracy = { turn: 5 };
    const later = createConquestGame(1, { ...base, scenarioId: 'malvinas_1982' });
    expect(conquestYear({ ...later, ...democracy })).toBe(1984);
    expect(eraCards({ ...base, scenarioId: 'malvinas_1982' }, democracy)).not.toContain('era_concert_raid');
  });

  it('are left out of online matches, which have no national politics', () => {
    const { politics: _politics, ...online } = createConquestGame(1, { playerName: 'Ana', home: '14' });
    expect(ERA_CARDS.every((card) => card.weight(online) === 0)).toBe(true);
  });
});
