import { describe, expect, it } from 'vitest';
import {
  CONQUEST_PROVINCE_IDS,
  MATCH_AFK_ROUNDS,
  MATCH_TURN_LIMITS,
  conquestPlanError,
  createConquestGame,
  createConquestMatch,
  isRoundReady,
  leaveConquestMatch,
  matchLeaders,
  matchStandings,
  parseConquestMatchAction,
  parseConquestPlan,
  resolveConquestRound,
  seatView,
} from '../index.js';
import type {
  ConquestMatch,
  ConquestMatchAction,
  ConquestPartyId,
  ConquestPlans,
  ConquestPlayer,
} from '../index.js';
import { editSeat } from './matchEdits.js';

const HOME = '50';

function newMatch(seed = 11, seats = 2, turnLimit?: number): ConquestMatch {
  const parties = ['pj', 'ucr', 'pro', 'libertarios', 'izquierda', 'provinciales'] as const;
  return createConquestMatch(seed, {
    seats: parties.slice(0, seats).map((party, index) => ({
      id: `s${index + 1}`,
      name: `Jugador ${index + 1}`,
      home: HOME,
      party,
    })),
    ...(turnLimit ? { turnLimit } : {}),
  });
}

const TIED_SUPPORT: Record<ConquestPartyId, number> = {
  pj: 30,
  ucr: 30,
  libertarios: 18,
  pro: 18,
  izquierda: 2,
  provinciales: 2,
  player: 0,
};

function withSupport(match: ConquestMatch, support: Record<ConquestPartyId, number>): ConquestMatch {
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => [id, { ...p, support: { ...support } }]),
  );
  return { ...match, provinces };
}

function playUntil(match: ConquestMatch, turn: number, plans: ConquestPlans = { s1: [], s2: [] }) {
  let next = match;
  while (!next.isOver && next.turn < turn) next = resolveConquestRound(next, plans);
  return next;
}

/** Both seats are well known, allied with the same parties and tied at home, so both win their own count. */
function rivalsFor(office: ConquestPlayer['office'], current: ConquestPlayer['office']): ConquestMatch {
  let match = withSupport(newMatch(5), TIED_SUPPORT);
  for (const id of ['s1', 's2'])
    match = editSeat(match, id, {
      renown: 100,
      office: current,
      candidacy: office,
      allies: ['libertarios', 'pro'],
    });
  return playUntil(match, match.electionEvery);
}

describe('createConquestMatch', () => {
  it('seats every player as a civilian of a distinct lobby party on one shared board', () => {
    const match = newMatch(11, 6);
    expect(match.seats).toHaveLength(6);
    expect(new Set(match.seats.map((seat) => seat.career.party)).size).toBe(6);
    for (const seat of match.seats) {
      expect(seat.career).toMatchObject({ office: 'civilian', status: 'active', home: HOME, renown: 0 });
      expect(seat.score).toBe(0);
    }
    expect(Object.keys(match.provinces).sort()).toEqual([...CONQUEST_PROVINCE_IDS].sort());
    const solo = createConquestGame(11, { playerName: 'x', home: HOME }).provinces;
    for (const [id, province] of Object.entries(match.provinces)) {
      expect(solo[id]).toEqual(province);
    }
  });

  it('rejects bad seat counts, shared parties, unknown homes and clamps the turn limit', () => {
    const seat = { id: 'a', name: 'A', home: HOME, party: 'pj' as const };
    expect(() => createConquestMatch(1, { seats: [seat] })).toThrow();
    expect(() => createConquestMatch(1, { seats: [seat, { ...seat, id: 'b' }] })).toThrow();
    expect(() =>
      createConquestMatch(1, { seats: [seat, { ...seat, id: 'b', party: 'ucr', home: '99' }] }),
    ).toThrow();
    expect(newMatch(1, 2, 999).turnLimit).toBe(MATCH_TURN_LIMITS.max);
    expect(newMatch(1, 2, 1).turnLimit).toBe(MATCH_TURN_LIMITS.min);
    expect(newMatch(1, 2).turnLimit).toBe(MATCH_TURN_LIMITS.default);
  });

  it('keeps the single-player API untouched', () => {
    const solo = createConquestGame(3, { playerName: 'Rocío', home: HOME });
    expect(solo.player.party).toBeNull();
    expect(solo.actionPoints).toBe(2);
  });
});

describe('action schema', () => {
  it('rebuilds known actions without extra fields', () => {
    expect(parseConquestMatchAction({ type: 'militate', province: HOME, funds: 999 })).toEqual({
      type: 'militate',
      province: HOME,
    });
    expect(parseConquestMatchAction({ type: 'alliance', party: 'pro' })).toEqual({
      type: 'alliance',
      party: 'pro',
    });
    expect(parseConquestMatchAction({ type: 'fundraise', x: 1 })).toEqual({ type: 'fundraise' });
  });

  it('rejects party, event and malformed actions', () => {
    for (const value of [
      null,
      [],
      'fundraise',
      { type: 'train_troops', province: '99' },
      { type: 'move_troops', from: HOME, to: '66', amount: 0 },
      { type: 'move_troops', from: HOME, to: '66', amount: 1.5 },
      { type: 'move_troops', from: HOME, to: '66', amount: 999 },
      { type: 'found_party', name: 'X', color: '#f97316' },
      { type: 'join_party', party: 'pj' },
      { type: 'militate', province: '99' },
      { type: 'alliance', party: 'player' },
      { type: 'resolve_event', choice: 0 },
    ])
      expect(parseConquestMatchAction(value)).toBeNull();
  });

  it('caps a plan at the round action points', () => {
    expect(parseConquestPlan([{ type: 'fundraise' }, { type: 'fundraise' }])).toHaveLength(2);
    expect(
      parseConquestPlan([{ type: 'fundraise' }, { type: 'fundraise' }, { type: 'fundraise' }]),
    ).toBeNull();
    expect(parseConquestPlan([{ type: 'fundraise' }, { type: 'nope' }])).toBeNull();
    expect(parseConquestPlan({})).toBeNull();
  });
});

describe('conquestPlanError', () => {
  it('accepts a valid plan and explains the first invalid action', () => {
    const match = newMatch();
    expect(
      conquestPlanError(match, 's1', [{ type: 'militate', province: HOME }, { type: 'fundraise' }]),
    ).toBeNull();
    expect(
      conquestPlanError(match, 's1', [{ type: 'fundraise' }, { type: 'campaign', province: HOME }]),
    ).toEqual({
      index: 1,
      error: 'needs_candidacy',
    });
    expect(conquestPlanError(match, 's1', [{ type: 'militate', province: '94' }])?.error).toBe(
      'out_of_reach',
    );
  });

  it('runs actions in order, so spending checks see earlier costs', () => {
    const poor = editSeat(newMatch(), 's1', { funds: 25 });
    expect(conquestPlanError(poor, 's1', [{ type: 'hire_security' }, { type: 'hire_security' }])).toEqual({
      index: 1,
      error: 'needs_funds',
    });
  });

  it('forbids allying with a party another player leads, and unknown or gone seats', () => {
    const match = newMatch();
    expect(conquestPlanError(match, 's1', [{ type: 'alliance', party: 'ucr' }])?.error).toBe('party_taken');
    expect(conquestPlanError(match, 's1', [{ type: 'alliance', party: 'pro' }])).toBeNull();
    expect(conquestPlanError(match, 'ghost', [])?.error).toBe('not_seated');
    expect(conquestPlanError(leaveConquestMatch(match, 's1'), 's1', [])?.error).toBe('seat_inactive');
    const tooMany = [
      { type: 'fundraise' },
      { type: 'fundraise' },
      { type: 'fundraise' },
    ] as ConquestMatchAction[];
    expect(conquestPlanError(match, 's1', tooMany)?.error).toBe('too_many_actions');
  });
});

describe('resolveConquestRound', () => {
  const plans: ConquestPlans = {
    s1: [{ type: 'militate', province: HOME }, { type: 'fundraise' }],
    s2: [{ type: 'militate', province: HOME }, { type: 'hire_security' }],
  };

  it('is deterministic for the same seed and plans', () => {
    expect(resolveConquestRound(newMatch(21), plans)).toEqual(resolveConquestRound(newMatch(21), plans));
    expect(resolveConquestRound(newMatch(21), plans)).not.toEqual(resolveConquestRound(newMatch(22), plans));
  });

  it('applies each seat’s plan to its own career only and advances the turn', () => {
    const match = newMatch();
    const next = resolveConquestRound(match, plans);
    const [s1, s2] = next.seats;
    expect(next.turn).toBe(2);
    expect(s1!.career.funds).toBeGreaterThan(match.seats[0]!.career.funds);
    expect(s1!.career.security).toBe(match.seats[0]!.career.security);
    expect(s2!.career.security).toBeGreaterThan(match.seats[1]!.career.security);
    expect(s2!.career.funds).toBe(match.seats[1]!.career.funds - 20);
    expect(s1!.career.renown).toBe(2);
    expect(next.provinces[HOME]!.support.pj).not.toBe(match.provinces[HOME]!.support.pj);
  });

  it('skips and logs actions that are invalid when they run', () => {
    const next = resolveConquestRound(newMatch(), { s1: [{ type: 'campaign', province: HOME }], s2: [] });
    expect(next.log).toContainEqual({
      turn: 1,
      kind: 'skipped',
      seat: 's1',
      action: 'campaign',
      error: 'needs_candidacy',
    });
  });

  it('treats a missing plan as a pass and stops waiting for seats away too long', () => {
    let match = newMatch();
    expect(isRoundReady(match, ['s1'])).toBe(false);
    for (let i = 0; i < MATCH_AFK_ROUNDS; i++) match = resolveConquestRound(match, { s1: [] });
    expect(match.seats[1]!.idleRounds).toBe(MATCH_AFK_ROUNDS);
    expect(isRoundReady(match, ['s1'])).toBe(true);
    match = resolveConquestRound(match, { s1: [], s2: [] });
    expect(match.seats[1]!.idleRounds).toBe(0);
    expect(isRoundReady(match, ['s1'])).toBe(false);
  });

  it('pays points only while holding office', () => {
    const match = editSeat(newMatch(), 's1', { office: 'diputado' });
    const next = resolveConquestRound(match, {});
    expect(next.seats[0]!.score).toBe(3);
    expect(next.seats[1]!.score).toBe(0);
  });
});

describe('elections between players', () => {
  it('gives the presidency to only one of two winning players', () => {
    const match = rivalsFor('presidente', 'gobernador');
    const presidents = match.seats.filter((seat) => seat.career.office === 'presidente');
    expect(presidents).toHaveLength(1);
    const loser = match.seats.find((seat) => seat.career.office !== 'presidente')!;
    expect(loser.career.office).toBe('civilian');
    const entries = match.log.filter((entry) => entry.kind === 'election');
    expect(entries.map((entry) => entry.kind === 'election' && entry.won).sort()).toEqual([false, true]);
  });

  it('lets only one player hold the same mayoralty', () => {
    const match = rivalsFor('intendente', 'concejal');
    expect(match.seats.filter((seat) => seat.career.office === 'intendente')).toHaveLength(1);
  });

  it('seats every player above the threshold in proportional offices', () => {
    const match = rivalsFor('concejal', 'civilian');
    expect(match.seats.every((seat) => seat.career.office === 'concejal')).toBe(true);
  });

  it('beats a player with no support against the AI parties', () => {
    let match = newMatch();
    match = editSeat(match, 's1', { renown: 100, office: 'gobernador', candidacy: 'presidente' });
    const provinces = Object.fromEntries(
      Object.entries(match.provinces).map(([id, p]) => [
        id,
        { ...p, support: { ...TIED_SUPPORT, pj: 0, ucr: 60 } },
      ]),
    );
    match = playUntil({ ...match, provinces }, match.electionEvery);
    expect(match.seats[0]!.career.office).toBe('civilian');
  });

  it('marks the winning governor on the map', () => {
    let match = withSupport(newMatch(5), { ...TIED_SUPPORT, pj: 50, ucr: 10 });
    match = editSeat(match, 's1', { renown: 100, office: 'diputado', candidacy: 'gobernador' });
    match = playUntil(match, match.electionEvery);
    expect(match.seats[0]!.career.office).toBe('gobernador');
    expect(match.provinces[HOME]!.governor).toBe('pj');
  });
});

describe('end of match', () => {
  it('ends at the turn limit with the highest score as winner', () => {
    let match = editSeat(newMatch(3, 2, MATCH_TURN_LIMITS.min), 's1', { office: 'diputado' });
    match = editSeat(match, 's1', {}, { score: 1 });
    match = playUntil(match, 99, {});
    expect(match.isOver).toBe(true);
    expect(match.turn).toBe(match.turnLimit);
    expect(match.winners).toEqual([matchStandings(match)[0]!.id]);
  });

  it('settles a tie on points by renown, then by support at home', () => {
    const tied = editSeat(
      editSeat(newMatch(3, 2), 's1', { renown: 50 }, { score: 4 }),
      's2',
      { renown: 50 },
      { score: 4 },
    );
    const leaders = (match: typeof tied) => matchLeaders(match).map(({ id }) => id);
    expect(leaders(editSeat(tied, 's2', { renown: 51 }))).toEqual(['s2']);
    const { home, party } = tied.seats[1]!.career;
    const province = tied.provinces[home]!;
    const loved = { ...province, support: { ...province.support, [party]: 99 } };
    expect(leaders({ ...tied, provinces: { ...tied.provinces, [home]: loved } })).toEqual(['s2']);
  });

  it('shares the win when nothing sets them apart and has no winner without points', () => {
    const match = newMatch(3, 2, 8);
    const [first, second] = match.seats;
    const { party, home, renown } = first!.career;
    const alike = editSeat(
      editSeat(match, first!.id, {}, { score: 4 }),
      second!.id,
      { party, home, renown },
      { score: 4 },
    );
    expect(matchLeaders(alike).map(({ id }) => id)).toEqual(['s1', 's2']);
    expect(playUntil(newMatch(3, 2, 8), 99, {}).winners).toEqual([]);
  });

  it('hands a leaving seat to a bot: career and points kept, never awaited again', () => {
    let match = editSeat(newMatch(), 's2', { office: 'intendente', candidacy: 'diputado' }, { score: 7 });
    match = leaveConquestMatch(match, 's2');
    const gone = match.seats[1]!;
    expect(gone).toMatchObject({ left: true, ai: false, bot: true, score: 7 });
    expect(gone.career).toMatchObject({ office: 'intendente', candidacy: 'diputado' });
    expect(match.log.at(-1)).toMatchObject({ kind: 'left', seat: 's2' });
    expect(isRoundReady(match, ['s1'])).toBe(true);
    expect(conquestPlanError(match, 's2', [])?.error).toBe('seat_inactive');
    const ignored = resolveConquestRound(match, { s1: [], s2: [{ type: 'hire_security' }] });
    expect(ignored).toEqual(resolveConquestRound(match, { s1: [] }));
    expect(ignored.seats[1]!.score).toBeGreaterThan(7);
    expect(ignored.seats[1]).toMatchObject({ idleRounds: 0, ai: false });
    expect(ignored.seats[1]!.career.office).toBe('intendente');
    const empty = leaveConquestMatch(match, 's1');
    expect(empty.isOver).toBe(true);
    expect(empty.winners).toEqual(['s2']);
  });

  it('exposes office holders with weak security to deadly attacks', () => {
    const deaths = [1, 2, 3, 4, 5].map((seed) => {
      let match = withSupport(newMatch(seed, 2, MATCH_TURN_LIMITS.max), { ...TIED_SUPPORT, pj: 60, ucr: 0 });
      match = editSeat(match, 's1', { office: 'presidente', security: 0, renown: 100 });
      match = playUntil(match, 99, {});
      return match.seats[0]!.career.status === 'dead';
    });
    expect(deaths.some(Boolean)).toBe(true);
  });
});

describe('seatView', () => {
  it('projects one seat into the single-player shape', () => {
    const match = newMatch();
    const view = seatView(match, 's2');
    expect(view.player.party).toBe('ucr');
    expect(view.provinces).toBe(match.provinces);
    expect(view.warMode).toBe(false);
    expect(() => seatView(match, 'nobody')).toThrow();
  });
});
