import { describe, expect, it } from 'vitest';
import {
  CELLS_TO_RISE,
  CELL_EFFECT,
  EXPOSURE_EFFECT,
  PEACE_TRAINING,
  REVOLUTION_COST,
  REVOLUTION_POINTS,
  RISING_CONDITIONS,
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
  risingEdge,
  risingFighters,
  risingNeighbours,
  turnsUntilElection,
} from '../index.js';
import type { ConquestAction, ConquestPlayer, ConquestProvince, ConquestState, UnitType } from '../index.js';
import { createRng } from '../utils.js';
import { winChance } from '../conquest/odds.js';
import { isElectionTurn } from '../conquest/elections.js';
import { nextAction, seedRange } from '../conquest/simulation.js';
import { settleResistance } from '../conquest/war.js';
import { playGame } from '../conquest/pathSimulation.js';
import { uprisingBalance } from '../conquest/uprisingSimulation.js';

const HOME = '50';
const CELL: ConquestAction = { type: 'organize_cell' };
const RISE: ConquestAction = { type: 'civil_war' };
const DISBAND: ConquestAction = { type: 'disband_cells' };
const LEADER: Partial<ConquestPlayer> = { party: 'izquierda', renown: 40, funds: 100 };

function game(player: Partial<ConquestPlayer> = LEADER, extra: Partial<ConquestState> = {}): ConquestState {
  const base = createConquestGame(7, { playerName: 'Ana', home: HOME });
  return { ...base, ...extra, player: { ...base.player, ...player } };
}

function withPlace(state: ConquestState, id: string, place: Partial<ConquestProvince>): ConquestState {
  return { ...state, provinces: { ...state.provinces, [id]: { ...state.provinces[id]!, ...place } } };
}

const withHome = (state: ConquestState, home: Partial<ConquestProvince>) => withPlace(state, HOME, home);

/** A province where the player's party has this much support. */
const partisans = ({ provinces }: ConquestState, id: string, share: number): Partial<ConquestProvince> => ({
  support: { ...provinces[id]!.support, izquierda: share },
});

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

  it('is a worse plan than the career when done every turn', { timeout: 120_000 }, () => {
    const drill = (state: ConquestState) => {
      const order: ConquestAction = { type: 'train_troops', province: state.player.home };
      return state.actionPoints === 2 && !conquestActionError(state, order) ? order : nextAction(state);
    };
    const seeds = seedRange(200, 1);
    const mean = (plan: typeof nextAction) =>
      seeds.reduce((sum, seed) => sum + playGame(seed, plan).score, 0) / seeds.length;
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

  it('can be disbanded, by officials too, with nothing back and no risk left', () => {
    const official = game({ ...LEADER, office: 'concejal', heat: 30 }, { cells: 3 });
    const quiet = applyConquestAction(official, DISBAND);
    expect(quiet.cells).toBeUndefined();
    expect(quiet.player).toEqual(official.player);
    expect(quiet.actionPoints).toBe(official.actionPoints - 1);
    expect(exposureRisk(quiet)).toBe(0);
    expect(conquestActionError(quiet, DISBAND)).toBe('no_cells');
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
    const risen = applyConquestAction(withHome(plotting(), { ...garrison(1), unrest: 60 }), RISE);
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

  it('is prepared with militants, a name and an angry province', () => {
    const { calmUnrest, militants, majority, famous } = RISING_CONDITIONS;
    const edge = (support: number, unrest: number, renown: number) => {
      const state = game({ ...LEADER, renown }, { cells: CELLS_TO_RISE });
      return risingEdge(withHome(state, { ...partisans(state, HOME, support), unrest }));
    };
    expect(edge(militants - 1, calmUnrest, famous - 1)).toEqual({ unrest: 0, militancy: 0, renown: 0 });
    expect(edge(militants, calmUnrest + 10, famous)).toEqual({ unrest: 1, militancy: 1, renown: 1 });
    expect(edge(majority, 100, famous)).toEqual({ unrest: 3, militancy: 2, renown: 1 });
    expect(edge(majority, 0, famous).unrest).toBe(-4);
  });

  it('spreads to angry neighbours where the party is strong, and only if it wins', () => {
    const { calmUnrest, neighbour } = RISING_CONDITIONS;
    const [near, far] = game().provinces[HOME]!.adjacent as [string, string];
    let state = withHome(plotting(), { ...garrison(1), unrest: 60 });
    for (const id of state.provinces[HOME]!.adjacent)
      state = withPlace(state, id, { ...partisans(state, id, neighbour), unrest: calmUnrest - 1 });
    expect(risingNeighbours(state)).toEqual([]);
    state = withPlace(state, near, { unrest: calmUnrest });
    state = withPlace(state, far, { ...partisans(state, far, neighbour - 1), unrest: calmUnrest });
    expect(risingNeighbours(state)).toEqual([near]);
    const risen = applyConquestAction(state, RISE);
    expect(risen.provinces[near]!.force).toBe('resistance');
    expect(risen.log).toContainEqual({ turn: 1, kind: 'joined', province: near });
    const crushed = applyConquestAction(withHome(state, garrison(60)), RISE);
    expect(crushed.provinces[near]!.force).toBe('state');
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
    for (const kind of ['rising', 'joined'])
      expect(
        parseConquestSave({ game: { ...state, log: [{ turn: 1, kind, province: 'x' }] }, record: null }),
      ).toBeNull();
  });
});

describe('conquest revolution', () => {
  const rebel = game({ ...LEADER, status: 'resistance' }, { warMode: true, turn: 14 });
  const victory = settleResistance(withPlace(rebel, '02', { force: 'resistance' }));

  it('pays like a presidency and wounds the economy', () => {
    expect(victory.player).toMatchObject({ status: 'active', office: 'presidente' });
    expect(victory.score).toBe(rebel.score + REVOLUTION_POINTS);
    expect(victory.economy!.inflation).toBe(rebel.economy!.inflation + REVOLUTION_COST.inflation);
    expect(victory.log.at(-1)).toEqual({ turn: 14, kind: 'restored' });
  });

  it('governs a whole term before the next election', () => {
    expect(victory.electionsFrom).toBe(18);
    expect(turnsUntilElection(victory)).toBe(5);
    expect(isElectionTurn({ ...victory, turn: 16 })).toBe(false);
    expect(isElectionTurn({ ...victory, turn: 20 })).toBe(true);
  });

  it('is saved with its election date', () => {
    expect(parseConquestSave({ game: victory, record: null })!.game.electionsFrom).toBe(18);
    for (const electionsFrom of [-1, 1.5, '18'])
      expect(parseConquestSave({ game: { ...victory, electionsFrom }, record: null })).toBeNull();
  });
});

/** One game in six rises: fewer games than this tell little about how the battles go. */
const PATIENT_RUNS = 500;

describe('conquest uprising balance', { timeout: 120_000 }, () => {
  it('is a real gamble for a plotter who prepares and waits', () => {
    const plot = uprisingBalance('patient', PATIENT_RUNS);
    expect(plot.rose).toBeGreaterThan(0.08);
    expect(plot.wonBattle).toBeGreaterThan(0.55);
    expect(plot.wonBattle).toBeLessThan(0.88);
    expect(plot.tookCapital).toBeGreaterThan(0.2);
    expect(plot.tookCapital).toBeLessThan(0.45);
    expect(plot.beatCareer).toBeGreaterThan(0.18);
    expect(plot.beatCareer).toBeLessThan(0.4);
  });

  it('is nearly hopeless in a calm country', () => {
    const plot = uprisingBalance('patient', 200, { unrest: -15 });
    expect(plot.rose).toBeLessThan(0.1);
    expect(plot.rose * plot.tookCapital).toBeLessThan(0.02);
  });

  it('is a bad idea from the first turn', () => {
    const plot = uprisingBalance('reckless', 100);
    expect(plot.exposed).toBeGreaterThan(0.6);
    expect(plot.planScore).toBeLessThan(plot.planCareerScore / 3);
  });
});
