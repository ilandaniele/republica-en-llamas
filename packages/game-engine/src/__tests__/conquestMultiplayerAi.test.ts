import { describe, expect, it } from 'vitest';
import {
  CELLS_TO_RISE,
  CONQUEST_AI_POLICIES,
  MATCH_AFK_ROUNDS,
  MATCH_HOLD_POINTS,
  conquestPlanError,
  conqueredProvinces,
  createConquestMatch,
  isRoundReady,
  leaveConquestMatch,
  planSeatAi,
  provinceHolder,
  resolveConquestRound,
} from '../index.js';
import type { ConquestAiPolicy, ConquestMatch, ConquestSeat } from '../index.js';
import { editProvince, editSeat, seat } from './matchEdits.js';
import { planEventChoiceAi } from '../conquest/multiplayer/ai.js';
import { BOT_POLICIES, runOnlineWarSimulation } from '../conquest/multiplayer/simulation.js';

const HOME_1 = '50';
const HOME_2 = '70';
const NEIGHBOUR = '74';

function newMatch(warMode = false, seed = 5): ConquestMatch {
  return createConquestMatch(seed, {
    seats: [
      { id: 's1', name: 'Uno', home: HOME_1, party: 'pj' },
      { id: 's2', name: 'Dos', home: HOME_2, party: 'ucr' },
    ],
    warMode,
  });
}

function goAway(match: ConquestMatch): ConquestMatch {
  let next = match;
  for (let round = 0; round < MATCH_AFK_ROUNDS; round++) next = resolveConquestRound(next, { s1: [] });
  return next;
}

describe('AI seat plans', () => {
  it('builds valid, deterministic plans for every policy', () => {
    const match = editSeat(newMatch(true), 's1', { funds: 60, renown: 20 });
    for (const policy of CONQUEST_AI_POLICIES) {
      const plan = planSeatAi(match, 's1', policy);
      expect(conquestPlanError(match, 's1', plan)).toBeNull();
      expect(planSeatAi(match, 's1', policy)).toEqual(plan);
    }
    expect(planSeatAi(match, 's1', 'passive')).toEqual([]);
  });

  it('sends newcomers through their local section before any list', () => {
    const match = editSeat(newMatch(), 's1', { renown: 100 });
    const plan = planSeatAi(match, 's1', 'politician');
    expect(plan).toContainEqual({ type: 'call_internal' });
    expect(plan).not.toContainEqual({ type: 'run_for_office' });
  });

  it('never has the caretaker stand for office', () => {
    const match = editSeat(newMatch(), 's1', { renown: 100, funds: 0, reached: 'concejal' });
    expect(planSeatAi(match, 's1', 'politician')).toContainEqual({ type: 'run_for_office' });
    expect(planSeatAi(match, 's1')).not.toContainEqual({ type: 'run_for_office' });
  });

  it('answers event cards with the affordable option worth most', () => {
    const harvest = editSeat(newMatch(), 's1', {}, { event: { cardId: 'harvest', province: HOME_1 } });
    expect(planEventChoiceAi(harvest, 's1')).toBe(1);
    const protest = editSeat(
      harvest,
      's1',
      { funds: 40 },
      { event: { cardId: 'protest', province: HOME_1 } },
    );
    expect(planEventChoiceAi(protest, 's1')).toBe(0);
    expect(planEventChoiceAi(editSeat(protest, 's1', { funds: 0 }), 's1')).toBe(1);
  });
});

describe('AI uprisings', () => {
  const REAL_STYLES = ['aggressive', 'builder', 'politician', 'plotter'] as const;
  const leader = (support: number, extra: Partial<ConquestSeat> = {}, turn = 1) => {
    const known = editSeat({ ...newMatch(), turn }, 's1', { renown: 90, funds: 90 }, extra);
    return editProvince(known, HOME_1, {
      unrest: support,
      support: { ...known.provinces[HOME_1]!.support, pj: support },
    });
  };
  const planned = (match: ConquestMatch, policy: ConquestAiPolicy) =>
    planSeatAi(match, 's1', policy).map(({ type }) => type);

  it('makes any bot plant cells and rise when its province would follow', () => {
    for (const style of REAL_STYLES) {
      expect(planned(leader(70), style)).toContain('organize_cell');
      expect(planned(leader(70, { cells: CELLS_TO_RISE }), style)).toContain('civil_war');
    }
  });

  it('keeps bots at their careers when the province would not follow or time is short', () => {
    const { turnLimit } = newMatch();
    for (const style of REAL_STYLES) {
      expect(planned(leader(5), style)).not.toContain('organize_cell');
      expect(planned(leader(70, {}, turnLimit - 2), style)).not.toContain('organize_cell');
      expect(planned(leader(5, { cells: 2 }), style)).toContain('disband_cells');
    }
  });

  it('never risks the seat of a player who is away', () => {
    for (const cells of [0, CELLS_TO_RISE]) {
      const plan = planned(leader(70, { cells }), 'caretaker');
      expect(plan).not.toContain('organize_cell');
      expect(plan).not.toContain('civil_war');
    }
  });
});

describe('AI takeover', () => {
  it('hands a seat away for too long to the AI and gives it back on the next plan', () => {
    const away = goAway(newMatch());
    expect(seat(away, 's2')).toMatchObject({ ai: true, left: false });
    expect(away.log).toContainEqual(expect.objectContaining({ kind: 'ai_takeover', seat: 's2' }));
    expect(isRoundReady(away, ['s1'])).toBe(true);
    const back = resolveConquestRound(away, { s1: [], s2: [] });
    expect(seat(back, 's2')).toMatchObject({ ai: false, idleRounds: 0 });
    expect(back.log).toContainEqual(expect.objectContaining({ kind: 'ai_return', seat: 's2' }));
  });

  it('plays the seat with the caretaker plan and freezes its points', () => {
    const away = editSeat(goAway(newMatch()), 's2', { office: 'intendente', funds: 0 }, { score: 9 });
    const next = resolveConquestRound(away, { s1: [] });
    expect(seat(next, 's2').score).toBe(9);
    expect(seat(next, 's2').career.funds).toBeGreaterThan(0);
    expect(next.log.filter((entry) => entry.kind === 'skipped')).toEqual([]);
    expect(resolveConquestRound(away, { s1: [] })).toEqual(next);
  });

  it('keeps an office only until the next election', () => {
    let match = editSeat(goAway(newMatch()), 's2', { office: 'gobernador', candidacy: null });
    match = { ...match, turn: 3 };
    expect(seat(match, 's2').career.office).toBe('gobernador');
    const voted = resolveConquestRound(match, { s1: [] });
    expect(seat(voted, 's2').career.office).toBe('civilian');
    expect(voted.log).not.toContainEqual(expect.objectContaining({ kind: 'reelection', seat: 's2' }));
  });

  it('still plays the seats that left before bots took over leavers', () => {
    const match = editSeat(newMatch(), 's2', { funds: 0 }, { left: true, ai: true });
    const next = resolveConquestRound(match, { s1: [] });
    expect(seat(next, 's2').career.funds).toBeGreaterThan(0);
    expect(seat(next, 's2')).toMatchObject({ left: true, ai: true, score: 0 });
  });

  it('keeps a leaving seat’s army in play instead of turning it over to the rebels', () => {
    const match = leaveConquestMatch(newMatch(true), 's2');
    const next = resolveConquestRound(match, { s1: [] });
    expect(provinceHolder(next, HOME_2)).toBe('s2');
    expect(next.provinces[HOME_2]!.force).toBe('state');
    expect(next.isOver).toBe(false);
    expect(leaveConquestMatch(next, 's1').isOver).toBe(true);
  });
});

describe('war rooms reward territory', () => {
  it('lets a seat army fight a local garrison and claim the province', () => {
    let match = editProvince(newMatch(true), HOME_1, { troops: 25 });
    match = editProvince(match, NEIGHBOUR, { troops: 2 });
    const move = { type: 'move_troops', from: HOME_1, to: NEIGHBOUR, amount: 24 } as const;
    expect(conquestPlanError(match, 's1', [move])).toBeNull();
    const next = resolveConquestRound(match, { s1: [move], s2: [] });
    expect(next.log).toContainEqual(
      expect.objectContaining({ kind: 'battle', to: NEIGHBOUR, defender: { force: 'state', seat: null } }),
    );
    expect(provinceHolder(next, NEIGHBOUR)).toBe('s1');
    expect(conqueredProvinces(next, 's1')).toBe(1);
  });

  it('scores conquered provinces on election day, not the home province', () => {
    const base = { ...newMatch(true), turn: 3 };
    const holding = { ...base, war: { holders: { [HOME_1]: 's1', [HOME_2]: 's2', [NEIGHBOUR]: 's1' } } };
    const plain = resolveConquestRound(base, { s1: [], s2: [] });
    const scored = resolveConquestRound(holding, { s1: [], s2: [] });
    expect(seat(scored, 's1').score - seat(plain, 's1').score).toBe(MATCH_HOLD_POINTS);
    expect(seat(scored, 's2').score).toBe(seat(plain, 's2').score);
  });
});

describe('online war balance', { timeout: 60_000 }, () => {
  for (const events of [true, false]) {
    it(`keeps every bot style below 60% wins with events ${events ? 'on' : 'off'}`, () => {
      const report = runOnlineWarSimulation(150, { warMode: true, events });
      for (const policy of BOT_POLICIES) expect(report.winRate[policy]).toBeLessThanOrEqual(0.6);
      expect(report.winRate.passive).toBe(0);
      expect(report.finishedInLimit).toBe(1);
      expect(report.averageRounds).toBeLessThanOrEqual(20);
    });
  }
});
