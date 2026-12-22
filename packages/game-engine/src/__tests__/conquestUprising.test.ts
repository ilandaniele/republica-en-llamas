import { describe, expect, it } from 'vitest';
import {
  CELLS_TO_RISE,
  CELL_EFFECT,
  EXPOSURE_EFFECT,
  PEACE_TRAINING,
  applyConquestAction,
  cellsReady,
  conquestActionError,
  createConquestGame,
  endConquestTurn,
  exposureRisk,
  parseConquestSave,
  rebelBase,
  resolveBattle,
  risingChance,
  risingFighters,
} from '../index.js';
import type { ConquestAction, ConquestPlayer, ConquestProvince, ConquestState, UnitType } from '../index.js';
import { createRng } from '../utils.js';
import { winChance } from '../conquest/odds.js';
import { nextAction } from '../conquest/simulation.js';
import { playGame } from '../conquest/pathSimulation.js';
import { uprisingBalance } from '../conquest/uprisingSimulation.js';

const HOME = '50';
const CELL: ConquestAction = { type: 'organize_cell' };
const RISE: ConquestAction = { type: 'civil_war' };
const LEADER: Partial<ConquestPlayer> = { party: 'izquierda', renown: 40, funds: 100 };

function game(player: Partial<ConquestPlayer> = LEADER, extra: Partial<ConquestState> = {}): ConquestState {
  const base = createConquestGame(7, { playerName: 'Ana', home: HOME });
  return { ...base, ...extra, player: { ...base.player, ...player } };
}

function withHome(state: ConquestState, home: Partial<ConquestProvince>): ConquestState {
  return { ...state, provinces: { ...state.provinces, [HOME]: { ...state.provinces[HOME]!, ...home } } };
}

const garrison = (police: number): Partial<ConquestProvince> => ({
  troops: police,
  units: { army: 0, gendarmerie: 0, police, rebels: 0 },
});

const plotting = (cells = CELLS_TO_RISE) => game(LEADER, { cells });

/** The first of many dice seeds whose result passes the test. */
function firstSeed<T>(attempt: (seed: number) => T, test: (result: T) => boolean): T {
  for (let seed = 1; seed <= 200; seed += 1) {
    const result = attempt(seed);
    if (test(result)) return result;
  }
  throw new Error('no seed passes');
}

describe('conquest training at peace', () => {
  const train = (unit: UnitType): ConquestAction => ({ type: 'train_troops', province: HOME, unit });

  it('charges more, scares the province and costs the party support', () => {
    const state = game({ party: 'pj', office: 'presidente', funds: 100 });
    const before = state.provinces[HOME]!;
    const trained = applyConquestAction(state, train('army'));
    const after = trained.provinces[HOME]!;
    expect(after.units!.army).toBe(before.units!.army + 3);
    expect(trained.player.funds).toBe(100 + PEACE_TRAINING.funds);
    expect(after.unrest).toBe(before.unrest + PEACE_TRAINING.unrest);
    expect(after.support.pj).toBeLessThan(before.support.pj);
  });

  it('keeps the wartime price and has no alarm in war', () => {
    const state = game({ party: 'pj', office: 'presidente', funds: 100 }, { warMode: true });
    const trained = applyConquestAction(state, train('army'));
    expect(trained.player.funds).toBe(90);
    expect(trained.provinces[HOME]!.unrest).toBe(state.provinces[HOME]!.unrest);
    expect(trained.provinces[HOME]!.support).toEqual(state.provinces[HOME]!.support);
  });

  it('lets officers train their own force from their command rank, party or not', () => {
    const officer = (path: 'military' | 'police', rank: number) => game({ path, rank, funds: 100 });
    expect(conquestActionError(officer('military', 1), train('army'))).toBe('needs_command_rank');
    expect(conquestActionError(officer('military', 2), train('army'))).toBeNull();
    expect(conquestActionError(officer('military', 2), train('police'))).toBe('police_command');
    expect(conquestActionError(officer('police', 2), train('police'))).toBeNull();
    expect(applyConquestAction(officer('police', 2), train('police')).provinces[HOME]!.units!.police).toBe(
      game().provinces[HOME]!.units!.police + 3,
    );
  });

  it('asks for the peacetime price', () => {
    const short = game({ party: 'pj', office: 'presidente', funds: -PEACE_TRAINING.funds - 1 });
    expect(conquestActionError(short, train('army'))).toBe('needs_funds');
  });

  it('is a worse plan than the career when done every turn', { timeout: 60_000 }, () => {
    const drill = (state: ConquestState) => {
      const order: ConquestAction = { type: 'train_troops', province: state.player.home };
      return state.actionPoints === 2 && !conquestActionError(state, order) ? order : nextAction(state);
    };
    const mean = (plan: typeof nextAction) =>
      Array.from({ length: 200 }, (_, seed) => playGame(seed + 1, plan).score).reduce((a, b) => a + b, 0) /
      200;
    expect(mean(drill)).toBeLessThan(mean(nextAction));
  });
});

describe('conquest secret cells', () => {
  it('needs a known civilian with a party and out of office', () => {
    expect(conquestActionError(game(), CELL)).toBeNull();
    expect(conquestActionError(game({ ...LEADER, party: null }), CELL)).toBe('rebels_need_leader');
    expect(conquestActionError(game({ ...LEADER, renown: 39 }), CELL)).toBe('rebels_need_leader');
    expect(conquestActionError(game({ ...LEADER, office: 'concejal' }), CELL)).toBe('rebels_need_leader');
    expect(conquestActionError(game({ ...LEADER, funds: 5 }), CELL)).toBe('needs_funds');
    expect(conquestActionError(plotting(), CELL)).toBe('cells_ready');
  });

  it('costs funds and draws police heat', () => {
    const state = applyConquestAction(game(), CELL);
    expect(state.cells).toBe(1);
    expect(state.player.funds).toBe(100 + CELL_EFFECT.funds);
    expect(state.player.heat).toBe(CELL_EFFECT.heat);
    expect(state.provinces).toEqual(game().provinces);
  });

  it('is riskier with cells and heat, and safer with unrest and bodyguards', () => {
    const calm = withHome(plotting(2), { unrest: 20 });
    const risk = exposureRisk(calm);
    const withPlayer = (player: Partial<ConquestPlayer>) => ({
      ...calm,
      player: { ...calm.player, ...player },
    });
    expect(exposureRisk(game())).toBe(0);
    expect(exposureRisk({ ...calm, cells: 3 })).toBeGreaterThan(risk);
    expect(exposureRisk(withPlayer({ heat: 40 }))).toBeGreaterThan(risk);
    expect(exposureRisk(withPlayer({ security: 100 }))).toBeLessThan(risk);
    expect(exposureRisk(withHome(calm, { unrest: 60 }))).toBeLessThan(risk);
  });

  it('makes the organiser pay when the police find the cells', () => {
    const exposed = firstSeed(
      (seed) => endConquestTurn({ ...plotting(), seed }),
      ({ log }) => log.some(({ kind }) => kind === 'cells_exposed'),
    );
    expect(exposed.cells).toBeUndefined();
    expect(exposed.player.renown).toBe(40 + EXPOSURE_EFFECT.renown);
    expect(exposed.player.funds).toBe(100 + EXPOSURE_EFFECT.funds);
    expect(exposed.warMode).toBe(false);
  });

  it('leaves the dice alone when there are no cells, and drops them on reaching the presidency', () => {
    const president = { ...LEADER, office: 'presidente' } as const;
    expect(endConquestTurn(game(president, { cells: 3 }))).toEqual(endConquestTurn(game(president)));
  });

  it('gathers in Buenos Aires when home is the capital', () => {
    expect(rebelBase(plotting())).toBe(HOME);
    expect(rebelBase(game({ ...LEADER, home: '02' }))).toBe('06');
  });
});

describe('conquest uprising', () => {
  it('needs the cells at peace, whoever governs the provinces', () => {
    const governed = withHome(plotting(CELLS_TO_RISE - 1), { governor: 'izquierda' });
    expect(cellsReady(governed)).toBe(false);
    expect(conquestActionError(governed, RISE)).toBe('cells_needed');
    expect(conquestActionError(plotting(), RISE)).toBeNull();
    expect(
      conquestActionError(withHome(game(LEADER, { warMode: true }), { governor: 'izquierda' }), RISE),
    ).toBeNull();
  });

  it('turns the province to the rebels and starts the war', () => {
    const risen = applyConquestAction(withHome(plotting(), garrison(1)), RISE);
    expect(risen.warMode).toBe(true);
    expect(risen.cells).toBeUndefined();
    expect(risen.player.status).toBe('resistance');
    expect(risen.provinces[HOME]!.force).toBe('resistance');
    expect(risen.provinces[HOME]!.units!.rebels).toBe(risen.provinces[HOME]!.troops);
    expect(risen.log.map(({ kind }) => kind)).toEqual(expect.arrayContaining(['civil_war', 'rising']));
    expect(Object.values(risen.provinces).filter(({ force }) => force === 'resistance')).toHaveLength(1);
  });

  it('ends the game when the garrison crushes it', () => {
    const crushed = applyConquestAction(withHome(plotting(), garrison(60)), RISE);
    expect(crushed.isOver).toBe(true);
    expect(crushed.player.status).toBe('eliminated');
    expect(crushed.warMode).toBe(false);
    expect(crushed.log.some(({ kind }) => kind === 'civil_war')).toBe(false);
    expect(crushed.log.at(-1)).toMatchObject({ kind: 'rising', won: false, province: HOME });
  });

  it('has better odds where unrest is high and the garrison small', () => {
    const odds = (home: Partial<ConquestProvince>) => risingChance(withHome(plotting(), home));
    expect(odds({ unrest: 65 })).toBeGreaterThan(odds({ unrest: 20 }));
    expect(odds(garrison(2))).toBeGreaterThan(odds(garrison(8)));
  });

  it('tells the player the real odds', () => {
    const attacker = { troops: 12, modifier: 1 };
    const defender = { troops: 5, modifier: 1 };
    const rng = createRng(3);
    const battles = Array.from({ length: 20_000 }, () => resolveBattle(rng, attacker, defender));
    const won = battles.filter(({ attackerWon }) => attackerWon).length / battles.length;
    expect(Math.abs(won - winChance(attacker, defender))).toBeLessThan(0.02);
    expect(winChance({ troops: 0, modifier: 0 }, defender)).toBe(0);
  });

  it('joins a home the party already governs when the country is at war', () => {
    const state = withHome({ ...plotting(), warMode: true }, { governor: 'izquierda', ...garrison(5) });
    const risen = applyConquestAction(state, RISE);
    expect(risen.provinces[HOME]!).toMatchObject({ force: 'resistance', troops: 5 + risingFighters(state) });
    expect(risen.cells).toBeUndefined();
  });

  it('is saved with its cells and refuses impossible ones', () => {
    const state = plotting(2);
    expect(parseConquestSave({ game: state, record: null })!.game.cells).toBe(2);
    for (const cells of [-1, 1.5, CELLS_TO_RISE + 1, '2'])
      expect(parseConquestSave({ game: { ...state, cells }, record: null })).toBeNull();
    const badEntry = { turn: 1, kind: 'rising', province: 'x', won: true };
    expect(parseConquestSave({ game: { ...state, log: [badEntry] }, record: null })).toBeNull();
  });

  it('is a gamble: some plotters take the capital, few do better than with a career', () => {
    const { exposed, rose, crushed, won, score, careerScore, profits } = uprisingBalance(100);
    expect(exposed).toBeGreaterThan(0.4);
    expect(crushed).toBeGreaterThan(rose * 0.1);
    expect(won).toBeGreaterThan(0.03);
    expect(won).toBeLessThan(0.3);
    expect(profits).toBeLessThan(0.1);
    expect(score).toBeLessThan(careerScore / 2);
  });
});
