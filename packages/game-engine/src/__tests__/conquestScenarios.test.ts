import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  CAPITAL,
  CONQUEST_PARTIES,
  CONQUEST_PROVINCE_IDS,
  CONQUEST_SCENARIOS,
  HISTORICAL_SCENARIOS,
  SCENARIO_CALENDARS,
  applyConquestAction,
  commandedProvinces,
  conquestActionError,
  conquestYear,
  createConquestGame,
  endConquestTurn,
  presidentialCard,
  scenarioEventBias,
} from '../index.js';
import type { ConquestStart, ConquestState, ScenarioId } from '../index.js';

const SCENARIO_IDS = Object.keys(HISTORICAL_SCENARIOS) as ScenarioId[];
const STARTS: ConquestStart[] = ['civilian', 'president'];

function scenarioGame(scenarioId: ScenarioId, startAs: ConquestStart, warMode = false, seed = 11) {
  return createConquestGame(seed, { playerName: 'Rocío', home: '14', scenarioId, startAs, warMode });
}

function play(state: ConquestState, turns: number): ConquestState {
  let next = state;
  for (let i = 0; i < turns && !next.isOver; i++) {
    if (next.pendingEvent) next = applyConquestAction(next, { type: 'resolve_event', choice: 1 });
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

function expectValidMap(state: ConquestState) {
  expect(Object.keys(state.provinces).sort()).toEqual([...CONQUEST_PROVINCE_IDS].sort());
  for (const province of Object.values(state.provinces)) {
    const total = CONQUEST_PARTIES.reduce((sum, party) => sum + province.support[party], 0);
    expect(total).toBeGreaterThan(99.5);
    expect(total).toBeLessThan(100.5);
    for (const party of CONQUEST_PARTIES) expect(province.support[party]).toBeGreaterThanOrEqual(0);
    expect(province.unrest).toBeGreaterThanOrEqual(0);
    expect(province.unrest).toBeLessThanOrEqual(100);
    expect(province.troops).toBeGreaterThanOrEqual(0);
  }
}

describe('conquest scenario data', () => {
  it('covers every classic scenario with a plausible era map', () => {
    expect(Object.keys(CONQUEST_SCENARIOS).sort()).toEqual([...SCENARIO_IDS].sort());
    for (const id of SCENARIO_IDS) {
      const scenario = CONQUEST_SCENARIOS[id];
      const total = AI_PARTIES.reduce((sum, party) => sum + scenario.support[party], 0);
      expect(total, id).toBe(100);
      expect(scenario.support[scenario.president.party], id).toBeGreaterThan(0);
      expect(scenario.president.allies, id).not.toContain(scenario.president.party);
      expect(scenario.president.name.length, id).toBeLessThanOrEqual(24);
      for (const province of CONQUEST_PROVINCE_IDS) {
        expect(scenario.support[scenario.governors[province]!], `${id} ${province}`).toBeGreaterThan(0);
      }
    }
  });

  it('keeps parties that did not exist yet weak or absent', () => {
    for (const id of SCENARIO_IDS) {
      const { support, customParties } = CONQUEST_SCENARIOS[id];
      const year = SCENARIO_CALENDARS[id].startYear;
      if (year < 2021 && !customParties?.libertarios) expect(support.libertarios, id).toBeLessThanOrEqual(10);
      if (year < 2003) expect(support.pro, id).toBe(0);
    }
  });
});

describe('conquest scenario starts', () => {
  for (const scenarioId of SCENARIO_IDS) {
    for (const startAs of STARTS) {
      it(`${scenarioId} as ${startAs} builds a valid, deterministic game`, () => {
        const scenario = CONQUEST_SCENARIOS[scenarioId];
        const state = scenarioGame(scenarioId, startAs);
        expect(scenarioGame(scenarioId, startAs)).toEqual(state);
        expectValidMap(state);
        expect(state.scenarioId).toBe(scenarioId);
        expect(conquestYear(state)).toBe(SCENARIO_CALENDARS[scenarioId].startYear);
        for (const [id, province] of Object.entries(state.provinces)) {
          expect(province.governor, id).toBe(scenario.governors[id]);
          const rivals = scenario.appointedGovernors
            ? []
            : CONQUEST_PARTIES.filter((party) => party !== province.governor);
          for (const rival of rivals) {
            expect(province.support[province.governor], `${id} ${rival}`).toBeGreaterThan(
              province.support[rival],
            );
          }
          for (const party of AI_PARTIES) {
            if (scenario.support[party] === 0) expect(province.support[party]).toBe(0);
          }
        }
        if (startAs === 'president') {
          expect(state.player).toMatchObject({
            name: scenario.president.name,
            party: scenario.president.party,
            office: 'presidente',
            home: CAPITAL,
            status: 'active',
            allies: [...scenario.president.allies],
          });
        } else {
          expect(state.player).toMatchObject({ office: 'civilian', party: null, home: '14', name: 'Rocío' });
        }
      });

      it(`${scenarioId} as ${startAs} survives twelve war turns`, () => {
        const start = scenarioGame(scenarioId, startAs, true, 5);
        if (startAs === 'president') expect(commandedProvinces(start)).toHaveLength(24);
        const later = play(start, 12);
        expect(play(scenarioGame(scenarioId, startAs, true, 5), 12)).toEqual(later);
        expectValidMap(later);
        expect(later.scenarioId).toBe(scenarioId);
        expect(later.turn).toBeGreaterThan(1);
      });
    }
  }
});

describe('historical president start', () => {
  it('takes office with the era national government and a pending classic card', () => {
    const start = scenarioGame('hiperinflacion_1989', 'president', false, 3);
    expect(start.presidency?.game.activeScenario).toBe('hiperinflacion_1989');
    expect(presidentialCard(start)).not.toBeNull();
  });
});

describe('conquest scenario rules', () => {
  it('leaves a free career untouched', () => {
    const free = createConquestGame(11, { playerName: 'Rocío', home: '14', startAs: 'president' });
    expect(free.scenarioId).toBeUndefined();
    expect(free.customParties).toBeUndefined();
    expect(free.player.office).toBe('civilian');
    expect(conquestYear(free)).toBeNull();
    expect(scenarioEventBias(free, 'protest')).toBe(1);
  });

  it('rejects an unknown scenario', () => {
    expect(() =>
      createConquestGame(1, { playerName: 'X', home: '14', scenarioId: 'nope' as ScenarioId }),
    ).toThrow();
  });

  it('advances the year every two turns', () => {
    const state = scenarioGame('corralito_2001', 'civilian');
    expect(conquestYear({ ...state, turn: 2 })).toBe(2001);
    expect(conquestYear({ ...state, turn: 3 })).toBe(2002);
  });

  it('exposes an era bias for the event deck', () => {
    const malvinas = scenarioGame('malvinas_1982', 'civilian');
    expect(scenarioEventBias(malvinas, 'incursion')).toBe(3);
    expect(scenarioEventBias(malvinas, 'unknown_card')).toBe(1);
  });

  it('draws the 1982 junta over an empty slot that a civilian cannot join', () => {
    const civilian = scenarioGame('malvinas_1982', 'civilian');
    expect(civilian.customParties?.libertarios?.name).toBe('Junta Militar');
    expect(conquestActionError(civilian, { type: 'join_party', party: 'libertarios' })).toBe('bad_party');
    expect(conquestActionError(civilian, { type: 'join_party', party: 'pj' })).toBeNull();
  });

  it('lets the 1982 appointed junta governors trail the vote', () => {
    const state = scenarioGame('malvinas_1982', 'civilian');
    const trailing = Object.values(state.provinces).filter(
      (province) => province.support.libertarios < province.support.pj,
    );
    expect(trailing.length).toBeGreaterThan(0);
  });

  it('starts the president in office, unable to climb further', () => {
    const president = scenarioGame('convertibilidad', 'president');
    expect(conquestActionError(president, { type: 'run_for_office' })).toBe('top_office');
    expect(conquestActionError(president, { type: 'militate', province: '94' })).toBeNull();
  });
});
