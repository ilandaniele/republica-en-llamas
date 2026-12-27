import { describe, expect, it } from 'vitest';
import {
  applyWorldAction,
  crimeAround,
  crimeLevel,
  nationalCrime,
  provinceCrime,
  robberyChance,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';
import { ROBBERY_CARD, dealRobbery, lootOf } from '../../conquest/world/robbery.js';
import { answered, civilianGame, rich, withWorldPart } from './helpers.js';

function withUnrest(state: ConquestState, unrest: number): ConquestState {
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, province]) => [id, { ...province, unrest }]),
  );
  return { ...state, provinces };
}

const quiet = withUnrest(answered(civilianGame()), 5);
const furious = withUnrest(answered(civilianGame()), 95);
const guarded = (state: ConquestState, security: number): ConquestState => ({
  ...state,
  player: { ...state.player, security },
});
const robbed = (state: ConquestState, rngStep = 0): ConquestState =>
  withWorldPart(
    { ...rich(state, 100), rngStep },
    {
      cards: [{ id: ROBBERY_CARD, cell: state.world!.hero.cell }],
    },
  );
const lastNews = ({ log }: ConquestState) => {
  const entry = log.at(-1)!;
  return entry.kind === 'world' ? entry.news : entry.kind;
};
/** Every way an answer can end, over many rolls. */
const endings = (state: ConquestState, choice: number) =>
  Array.from({ length: 200 }, (_, step) => applyWorldAction(robbed(state, step), { type: 'answer', choice }));

describe('crime', () => {
  it('rises with unrest and falls with police on the streets', () => {
    expect(nationalCrime(furious)).toBeGreaterThan(nationalCrime(quiet));
    const cell = furious.world!.hero.cell;
    const police = {
      ...furious.world!.units.find(({ side }) => side === 'state')!,
      type: 'police' as const,
      cell,
    };
    const patrolled = withWorldPart(furious, {
      units: [...furious.world!.units, { ...police, id: 999 }],
    });
    expect(provinceCrime(patrolled, '14')).toBeLessThan(provinceCrime(furious, '14'));
    expect(crimeAround(patrolled)).toBe(provinceCrime(patrolled, '14'));
  });

  it('stays between 0 and 100 and names its level', () => {
    expect(nationalCrime(furious)).toBeLessThanOrEqual(100);
    expect([0, 35, 52, 70].map(crimeLevel)).toEqual(['low', 'medium', 'high', 'extreme']);
  });

  it('makes robberies likelier, less so for whoever has bodyguards', () => {
    expect(robberyChance(furious)).toBeGreaterThan(robberyChance(quiet));
    expect(robberyChance(guarded(furious, 90))).toBeLessThan(robberyChance(guarded(furious, 10)));
    const president: ConquestState = { ...furious, player: { ...furious.player, office: 'presidente' } };
    expect(robberyChance(president)).toBe(0);
  });
});

describe('a robbery', () => {
  const isRobbed = ({ world }: ConquestState) => world!.cards.some(({ id }) => id === ROBBERY_CARD);

  it('never ends a game that has just begun', () => {
    const first = Array.from({ length: 60 }, (_, rngStep) => dealRobbery({ ...furious, turn: 4, rngStep }));
    expect(first.some(isRobbed)).toBe(false);
  });

  it('is dealt in the street, and not again in the next turns', () => {
    const dealt = Array.from({ length: 60 }, (_, rngStep) =>
      dealRobbery({ ...furious, turn: 5, rngStep }),
    ).find(isRobbed)!;
    expect(dealt).toBeDefined();
    const later = withWorldPart(dealt, { cards: [] });
    for (let rngStep = 0; rngStep < 60; rngStep++)
      expect(dealRobbery({ ...later, rngStep }).world!.cards).toHaveLength(0);
  });

  it('usually costs only money to whoever hands it over', () => {
    const all = endings(furious, 0);
    const lost = all.filter((state) => lastNews(state) === 'robbed');
    expect(lost.length).toBeGreaterThan(160);
    const before = robbed(furious);
    expect(lost[0]!.player.funds).toBe(before.player.funds - lootOf(before));
  });

  it('can kill whoever fights back, and that ends the game', () => {
    const all = endings(furious, 2);
    const deaths = all.filter(({ player }) => player.status === 'dead');
    expect(deaths.length).toBeGreaterThan(20);
    expect(deaths.length).toBeLessThan(100);
    expect(deaths[0]).toMatchObject({ isOver: true, world: { cards: [] } });
    expect(lastNews(deaths[0]!)).toBe('murdered');
    expect(all.some((state) => lastNews(state) === 'wounded')).toBe(true);
    expect(all.some((state) => lastNews(state) === 'escaped_thieves')).toBe(true);
  });

  it('kills less often somebody with bodyguards', () => {
    const deaths = (security: number) =>
      endings(guarded(furious, security), 2).filter(({ player }) => player.status === 'dead').length;
    expect(deaths(90)).toBeLessThan(deaths(10));
  });
});
