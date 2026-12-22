import { describe, expect, it } from 'vitest';
import {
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
import type { ConquestMatch, ConquestPlayer, ConquestProvince, ConquestSeat } from '../index.js';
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

function editSeat(
  match: ConquestMatch,
  id: string,
  career: Partial<ConquestPlayer>,
  extra: Partial<ConquestSeat> = {},
): ConquestMatch {
  return {
    ...match,
    seats: match.seats.map((seat) =>
      seat.id === id ? { ...seat, ...extra, career: { ...seat.career, ...career } } : seat,
    ),
  } as ConquestMatch;
}

function editProvince(match: ConquestMatch, id: string, update: Partial<ConquestProvince>): ConquestMatch {
  return { ...match, provinces: { ...match.provinces, [id]: { ...match.provinces[id]!, ...update } } };
}

const seat = (match: ConquestMatch, id: string) => match.seats.find((entry) => entry.id === id)!;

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

  it('never has the caretaker stand for office', () => {
    const match = editSeat(newMatch(), 's1', { renown: 100, funds: 0 });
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

describe('online war balance', () => {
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
