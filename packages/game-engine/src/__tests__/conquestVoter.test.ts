import { describe, expect, it } from 'vitest';
import {
  MARCH_EFFECT,
  MAX_UNPAID_TURNS,
  VOLUNTEER_EFFECT,
  applyConquestAction,
  conquestActionError,
  conquestSetupRecord,
  createConquestGame,
  currentGovernment,
  endConquestTurn,
  livingConditions,
  livingCost,
  livingPoints,
  newConquestRecord,
  parseConquestMove,
  parseConquestSave,
  parseConquestSetupRecord,
  replayConquest,
} from '../index.js';
import type { ConquestAction, ConquestOptions, ConquestState } from '../index.js';
import { simulateVoters } from '../conquest/voterSimulation.js';

const HOME = '14';
const VOTER: ConquestOptions = { playerName: 'Ana', home: HOME, startAs: 'voter' };
const newVoter = (seed = 3) => createConquestGame(seed, VOTER);

const withFunds = (game: ConquestState, funds: number): ConquestState => ({
  ...game,
  player: { ...game.player, funds },
});

describe('a voter in Conquest', () => {
  it('starts with a household, no party and no office, in any era', () => {
    const game = createConquestGame(3, { ...VOTER, scenarioId: 'corralito_2001' });
    expect(game.household).toEqual({ unpaidTurns: 0, voted: null });
    expect(game.player).toMatchObject({ office: 'civilian', party: null });
    expect(createConquestGame(3, { playerName: 'Ana', home: HOME }).household).toBeUndefined();
  });

  it.each<ConquestAction>([
    { type: 'join_party', party: 'pj' },
    { type: 'found_party', name: 'Vecinos', color: '#8e44ad' },
    { type: 'organize_cell' },
  ])('cannot start a political career: $type', (action) => {
    expect(conquestActionError(newVoter(), action)).toBe('voter_life');
  });

  it('keeps marching and volunteering out of the other modes', () => {
    const civilian = createConquestGame(3, { playerName: 'Ana', home: HOME });
    expect(conquestActionError(civilian, { type: 'march' })).toBe('voters_only');
    expect(conquestActionError(civilian, { type: 'volunteer' })).toBe('voters_only');
  });

  it('takes votes from the government by marching', () => {
    const game = newVoter();
    const ruling = currentGovernment(game)!.party!;
    const next = applyConquestAction(game, { type: 'march' });
    expect(next.provinces[HOME]!.support[ruling]).toBeLessThan(game.provinces[HOME]!.support[ruling]);
    expect(next.provinces[HOME]!.unrest).toBeCloseTo(game.provinces[HOME]!.unrest + MARCH_EFFECT.unrest);
    expect(next.actionPoints).toBe(game.actionPoints - 1);
  });

  it('pays to calm the province by volunteering', () => {
    const game = newVoter();
    const next = applyConquestAction(game, { type: 'volunteer' });
    expect(next.player.funds).toBe(game.player.funds + VOLUNTEER_EFFECT.funds);
    expect(next.provinces[HOME]!.unrest).toBeLessThan(game.provinces[HOME]!.unrest);
    expect(conquestActionError(withFunds(game, 0), { type: 'volunteer' })).toBe('needs_funds');
  });

  it('scores each good condition and pays the month when the turn ends', () => {
    const game = withFunds(newVoter(), 100);
    const next = endConquestTurn(game);
    expect(livingConditions(game)).toMatchObject({ bills: true, savings: true, heard: false });
    expect(next.score).toBe(livingPoints(game));
    expect(next.player.funds).toBe(100 - livingCost(game));
  });

  it('costs more as inflation rises and the family grows', () => {
    const game = newVoter();
    const inflated = { ...game, economy: { ...game.economy!, inflation: 200 } };
    expect(livingCost(inflated)).toBeGreaterThan(livingCost(game));
    expect(livingCost({ ...game, turn: 40 })).toBeGreaterThan(livingCost(game));
  });

  it('counts a candidate who won as being heard', () => {
    const game = newVoter();
    const { party } = currentGovernment(game)!;
    const heard = { ...game, household: { unpaidTurns: 0, voted: party } };
    expect(livingConditions(heard).heard).toBe(true);
  });

  it('leaves the country after too many unpaid months, and a paid one starts the count again', () => {
    const broke = (unpaidTurns: number, funds: number) =>
      endConquestTurn({ ...withFunds(newVoter(), funds), household: { unpaidTurns, voted: null } });
    expect(broke(MAX_UNPAID_TURNS - 1, 100).household!.unpaidTurns).toBe(0);
    expect(broke(0, 0)).toMatchObject({ isOver: false, household: { unpaidTurns: 1 } });
    const gone = broke(MAX_UNPAID_TURNS - 1, 0);
    expect(gone).toMatchObject({ isOver: true, player: { status: 'emigrated' } });
    expect(gone.log.at(-1)).toMatchObject({ kind: 'emigrated' });
  });

  it('survives a save and replays move by move', () => {
    const setup = conquestSetupRecord({ ...VOTER, openingCard: true });
    expect(parseConquestSetupRecord(setup)).toEqual(setup);
    expect(parseConquestMove({ type: 'march', extra: 1 })).toEqual({ type: 'march' });
    const game = applyConquestAction(newVoter(), { type: 'march' });
    const { game: replayed } = replayConquest(3, conquestSetupRecord(VOTER), [{ type: 'march' }]);
    expect(replayed.provinces).toEqual(game.provinces);
    const save = { game, record: newConquestRecord(VOTER) };
    expect(parseConquestSave(JSON.parse(JSON.stringify(save)))?.game.household).toEqual(game.household);
  });

  it.each([
    { unpaidTurns: -1, voted: null },
    { unpaidTurns: 99, voted: null },
    { unpaidTurns: 0, voted: 'x' },
    1,
  ])('refuses a save with a broken household: %j', (household) => {
    expect(parseConquestSave({ game: { ...newVoter(), household }, record: null })).toBeNull();
  });

  it('rewards work, punishes doing nothing and makes hyperinflation hard', () => {
    const today = simulateVoters(30, 'worker');
    expect(today.stayed).toBeGreaterThanOrEqual(90);
    expect(simulateVoters(30, 'idle').stayed).toBe(0);
    const hyper = simulateVoters(30, 'worker', 'hiperinflacion_1989');
    expect(hyper.stayed).toBeLessThan(50);
    expect(hyper.turns).toBeGreaterThan(15);
  });
});
