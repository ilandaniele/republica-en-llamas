import { describe, expect, it } from 'vitest';
import {
  CONQUEST_PROVINCE_IDS,
  HISTORICAL_SCENARIOS,
  RUNAWAY_STRESS,
  applyConquestAction,
  createConquestGame,
  economicPressure,
  economicStress,
  endConquestTurn,
  inCrisis,
  isRunawayEconomy,
  nationalEconomy,
  purchasingPower,
  syncPresidency,
  withEconomyDefaults,
} from '../index.js';
import type { ConquestEconomy, ConquestPlayer, ConquestState, GameState, ScenarioId } from '../index.js';

const HOME = '50';
const WRECKED = { inflation: 190, dollar: 95, unemployment: 30 };

const newGame = (seed = 7) => createConquestGame(seed, { playerName: 'Rocío', home: HOME });

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withEconomy(state: ConquestState, economy: Partial<ConquestEconomy>): ConquestState {
  return { ...state, economy: { ...state.economy!, ...economy } };
}

function withUnrest(state: ConquestState, unrest: number, count = 24): ConquestState {
  const provinces = { ...state.provinces };
  for (const id of CONQUEST_PROVINCE_IDS.filter((p) => p !== '02').slice(0, count))
    provinces[id] = { ...provinces[id]!, unrest, baseUnrest: unrest };
  return { ...state, provinces };
}

function withNation(state: ConquestState, economic: Partial<GameState['economic']>): ConquestState {
  const { game } = state.presidency!;
  return {
    ...state,
    presidency: { ...state.presidency!, game: { ...game, economic: { ...game.economic, ...economic } } },
  };
}

const president = (state = newGame()) =>
  syncPresidency(withPlayer(state, { party: 'pj', office: 'presidente', renown: 80 }));

function play(state: ConquestState, turns: number): ConquestState {
  let next = state;
  for (let turn = 0; turn < turns; turn += 1) next = endConquestTurn({ ...next, pendingEvent: null });
  return next;
}

describe('conquest national economy', () => {
  it('opens a free career with a healthy economy and an era with its own figures', () => {
    const today = nationalEconomy(newGame())!;
    expect(economicStress(today)).toBe(0);
    expect(purchasingPower(newGame())).toBe(1);
    const hyper = createConquestGame(7, {
      playerName: 'R',
      home: HOME,
      scenarioId: 'hiperinflacion_1989',
    });
    const era = HISTORICAL_SCENARIOS.hiperinflacion_1989;
    expect(nationalEconomy(hyper)).toMatchObject({
      inflation: era.inflation,
      dollar: 100 - era.currencyStrength,
    });
    expect(purchasingPower(hyper)).toBeLessThan(0.7);
  });

  it('drifts every turn, replayable from the seed', () => {
    const next = play(newGame(), 5);
    expect(nationalEconomy(next)).toEqual(nationalEconomy(play(newGame(), 5)));
    expect(nationalEconomy(next)).not.toEqual(nationalEconomy(newGame()));
    expect(nationalEconomy(play(newGame(8), 5))).not.toEqual(nationalEconomy(next));
  });

  it('gets worse when the provinces riot', () => {
    const calm = nationalEconomy(play(withUnrest(newGame(), 15), 6))!;
    const riots = nationalEconomy(play(withUnrest(newGame(), 80), 6))!;
    expect(riots.inflation).toBeGreaterThan(calm.inflation + 10);
    expect(riots.dollar).toBeGreaterThan(calm.dollar + 10);
    expect(riots.unemployment).toBeGreaterThan(calm.unemployment + 2);
  });

  it('shrinks what everyone earns and heats every province when it goes bad', () => {
    const worker = withPlayer(newGame(), { path: 'worker' });
    const earned = (state: ConquestState) =>
      applyConquestAction(state, { type: 'work' }).player.funds - state.player.funds;
    expect(earned(worker)).toBe(8);
    expect(earned(withEconomy(worker, WRECKED))).toBe(5);
    expect(economicPressure(worker)).toBe(0);
    expect(economicPressure(withEconomy(worker, WRECKED))).toBeGreaterThan(10);
    const total = (state: ConquestState) => Object.values(state.provinces).reduce((s, p) => s + p.unrest, 0);
    expect(total(play(withEconomy(worker, WRECKED), 1))).toBeGreaterThan(total(play(worker, 1)));
  });

  it('is the same economy as the national government while the player is president', () => {
    const inherited = president(withEconomy(newGame(), { inflation: 77, dollar: 70 }));
    expect(inherited.presidency!.game.economic).toMatchObject({ inflation: 77, currencyStrength: 30 });

    const governed = withNation(inherited, { inflation: 33, currencyStrength: 58 });
    expect(nationalEconomy(governed)).toMatchObject({ inflation: 33, dollar: 42 });
    let state = governed;
    for (let turn = 0; turn < 3 && state.presidency; turn += 1) {
      state = play({ ...state, electionEvery: 99, presidency: { ...state.presidency, cardId: null } }, 1);
      const { economic } = state.presidency!.game;
      const seen = nationalEconomy(state)!;
      expect(seen.inflation).toBeCloseTo(economic.inflation, 0);
      expect(seen.dollar).toBeCloseTo(100 - economic.currencyStrength, 0);
    }
  });

  it('leaves the country the economy the president made', () => {
    const governed = withNation(president(), { inflation: 88, currencyStrength: 20 });
    const left = syncPresidency(withPlayer(governed, { office: 'civilian' }));
    expect(left.presidency).toBeUndefined();
    expect(left.economy).toMatchObject({ inflation: 88, dollar: 80 });
  });

  it('gives saves from before it existed an economy', () => {
    const { economy: _economy, ...old } = newGame();
    expect(nationalEconomy(old)).toBeNull();
    expect(withEconomyDefaults(old).economy).toEqual(newGame().economy);
    const { economy: _lost, ...oldPresident } = withNation(president(), { inflation: 61 });
    expect(nationalEconomy(withEconomyDefaults(oldPresident))!.inflation).toBe(61);
    const kept = withEconomy(newGame(), { inflation: 50 });
    expect(withEconomyDefaults(kept).economy).toEqual(kept.economy);
    expect(play(old, 3).economy).toBeUndefined();
  });
});

describe('conquest economic crisis', () => {
  it('needs both a runaway economy and hot provinces to tip a country that would hold', () => {
    const tense = withUnrest(withUnrest(newGame(), 20), 48, 4);
    expect(inCrisis(tense)).toBe(false);
    const wrecked = withEconomy(tense, WRECKED);
    expect(isRunawayEconomy(wrecked)).toBe(true);
    expect(inCrisis(wrecked)).toBe(true);
    expect(inCrisis(withEconomy(withUnrest(newGame(), 20), WRECKED))).toBe(false);
  });

  it("never counts an era's own opening economy, however bad", () => {
    for (const scenarioId of Object.keys(HISTORICAL_SCENARIOS) as ScenarioId[]) {
      const opening = createConquestGame(7, { playerName: 'R', home: HOME, scenarioId });
      expect(isRunawayEconomy(opening), scenarioId).toBe(false);
      expect(economicPressure(opening), scenarioId).toBe(0);
    }
  });

  it('brings war closer in a bad era only once the economy clearly worsens', () => {
    const era = createConquestGame(7, {
      playerName: 'R',
      home: HOME,
      scenarioId: 'libertad_avanza_2023',
    });
    const tense = withUnrest(withUnrest(era, 20), 48, 4);
    expect(inCrisis(tense)).toBe(false);
    const slightlyWorse = withEconomy(tense, { inflation: 150 });
    expect(economicStress(slightlyWorse.economy!)).toBeGreaterThan(RUNAWAY_STRESS);
    expect(inCrisis(slightlyWorse)).toBe(false);
    const muchWorse = withEconomy(tense, WRECKED);
    expect(economicPressure(muchWorse)).toBeGreaterThan(0);
    expect(inCrisis(muchWorse)).toBe(true);
  });
});
