import { describe, expect, it } from 'vitest';
import {
  CONQUEST_SCENARIOS,
  RUNGS,
  SITUATION_IDS,
  applyConquestAction,
  createConquestGame,
  endConquestTurn,
  parseConquestSave,
  presidentialCard,
} from '../../index.js';
import type { ConquestOptions, ConquestState, ScenarioId, SituationId } from '../../index.js';
import { atomOf } from '../../conquest/world/atom/state.js';
import { ERA_BEGINNINGS, SITUATIONS } from '../../conquest/world/beginningsData.js';
import { FLASHPOINTS, flashpointsOf } from '../../conquest/world/flashpoints.js';
import { zonesOf } from '../../conquest/world/group.js';
import { NATIONS, nationsNow } from '../../conquest/world/nations.js';
import { CONQUEST_ES } from '../../i18n/conquest.js';
import { CONQUEST_STARTS_EN, CONQUEST_STARTS_ES } from '../../i18n/conquestStarts.js';

const begin = (options: Partial<ConquestOptions> = {}, seed = 7): ConquestState =>
  createConquestGame(seed, { playerName: 'Ana', home: '14', world: true, openingCard: true, ...options });

const PEOPLE: Partial<ConquestOptions>[] = [{}, { character: 'milei' }, { character: 'kingpin' }];
const ERAS = Object.keys(CONQUEST_SCENARIOS) as ScenarioId[];

function play(state: ConquestState, turns: number): ConquestState {
  let next = state;
  for (let i = 0; i < turns && !next.isOver; i++) {
    if (next.pendingEvent) next = applyConquestAction(next, { type: 'resolve_event', choice: 0 });
    const card = presidentialCard(next);
    if (card)
      next = applyConquestAction(next, {
        type: 'presidential_decision',
        decision: card.isLaw ? { congress: 'vote' } : { choice: 0 },
      });
    next = endConquestTurn(next);
  }
  return next;
}

/** A game that can be stored and opened again is a game the checks accept. */
function isSound(state: ConquestState) {
  const stored = JSON.parse(JSON.stringify(state)) as ConquestState;
  expect(parseConquestSave(stored)?.game).toEqual(stored);
}

describe('today in trouble', () => {
  it.each(SITUATION_IDS)('%s begins sound, and plays on, whoever the player is', (situation) => {
    for (const person of PEOPLE) {
      const state = begin({ ...person, situation });
      isSound(state);
      isSound(play(state, 6));
    }
  });

  it.each(SITUATION_IDS)('%s is a different game from an ordinary today', (situation) => {
    expect(begin({ situation }).economy).toBeDefined();
    expect({ ...begin({ situation }), log: [] }).not.toEqual({ ...begin(), log: [] });
  });

  it('says what each one is like in both languages', () => {
    for (const id of SITUATION_IDS)
      for (const text of ['label', 'hint'])
        for (const table of [CONQUEST_STARTS_ES, CONQUEST_STARTS_EN])
          expect(table[`conquest.situation.${id}.${text}`], id).toBeTruthy();
    expect(CONQUEST_ES['conquest.setup.origin']).toBeTruthy();
  });

  it('puts the country in default, or in a good year', () => {
    const [ordinary, broke, lucky] = [undefined, 'default', 'tailwind'].map(
      (situation) =>
        begin({ character: 'milei', situation: situation as SituationId }).presidency!.game.economic,
    );
    expect(broke!.inflation).toBeGreaterThan(ordinary!.inflation + 15);
    expect(broke!.foreignReserves).toBeLessThan(ordinary!.foreignReserves);
    expect(lucky!.inflation).toBeLessThan(ordinary!.inflation);
    expect(lucky!.foreignReserves).toBeGreaterThan(ordinary!.foreignReserves);
  });

  it('gives the cartel ground and people before the first turn', () => {
    const cells = (state: ConquestState) => zonesOf(state, 'rebels').length;
    expect(cells(begin())).toBe(0);
    expect(cells(begin({ situation: 'cartel' }))).toBe(2);
  });

  it('splits the country in two armies, and never takes the home of the player', () => {
    const split = begin({ situation: 'split', home: '38' });
    expect(split.warMode).toBe(true);
    const lost = Object.keys(split.provinces).filter((id) => split.provinces[id]!.force === 'rebels');
    expect(lost).not.toContain('38');
    expect(lost.length).toBe(SITUATIONS.split.rebels!.length - 1);
  });

  it('opens at the brink with two powers facing each other', () => {
    const atom = atomOf(begin({ situation: 'brink' }));
    expect(atom.standoff).toMatchObject({ nation: 'us', rival: 'ru' });
    expect(atom.standoff!.rung).toBeLessThan(RUNGS.length);
    expect(atom.alarm).toBeGreaterThan(atomOf(begin()).alarm + 25);
  });

  it('is ignored in another era, and in a map without a living world', () => {
    const era = { scenarioId: 'corralito_2001' } as const;
    expect(begin({ ...era, situation: 'default' })).toEqual(begin(era));
    const still = { world: false } as const;
    expect(begin({ ...still, situation: 'default' })).toEqual(begin(still));
  });
});

describe('what the world was busy with in each era', () => {
  it.each(ERAS)('%s begins sound and plays on', (scenarioId) => {
    for (const startAs of ['civilian', 'president'] as const) {
      const state = begin({ scenarioId, startAs });
      isSound(state);
      isSound(play(state, 4));
    }
  });

  it('opens every trouble it was meant to', () => {
    for (const [scenarioId, { topics = [] }] of Object.entries(ERA_BEGINNINGS)) {
      const state = begin({ scenarioId: scenarioId as ScenarioId });
      expect(flashpointsOf(state).map(({ kind, nation, stage }) => [kind, nation, stage])).toEqual(
        topics.map(({ kind, nation, stage }) => [kind, nation, stage]),
      );
    }
  });

  it('only names countries that existed, in places where such a thing can begin', () => {
    for (const [scenarioId, { topics = [], ties = {} }] of Object.entries(ERA_BEGINNINGS)) {
      const now = nationsNow(begin({ scenarioId: scenarioId as ScenarioId }));
      for (const id of Object.keys(ties)) expect(NATIONS.some((nation) => nation.id === id)).toBe(true);
      for (const { kind, nation, rival } of topics) {
        const place = now.find(({ id }) => id === nation);
        expect(place, `${scenarioId} ${nation}`).toBeDefined();
        expect(FLASHPOINTS[kind].starts(place!), `${scenarioId} ${kind}`).toBe(true);
        if (rival) expect(now.some(({ id }) => id === rival)).toBe(true);
      }
    }
  });

  it('has Britain as an enemy in 1982, and no common market before 1991', () => {
    const { nations } = begin({ scenarioId: 'malvinas_1982' }).world!;
    expect(nations.gb!.relation).toBeLessThan(-60);
    expect(nations.br!.treaties).toEqual([]);
    expect(begin().world!.nations.br!.treaties.length).toBeGreaterThan(0);
  });
});
