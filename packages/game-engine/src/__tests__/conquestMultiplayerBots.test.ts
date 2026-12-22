import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  MATCH_AFK_ROUNDS,
  WAR_COUNTDOWN,
  conquestPlanError,
  createConquestMatch,
  isRoundReady,
  isSeatAwaited,
  nationalEconomy,
  planBotTurn,
  provinceHolder,
  redactMatchFor,
  resolveConquestRound,
  seatPresidentialCard,
  seatPresidentialError,
  seatView,
  startingEconomy,
} from '../index.js';
import type { ConquestMatch, ConquestMatchOptions, ConquestPlayer, ConquestSeat } from '../index.js';

const HOMES = ['50', '70', '14', '82', '06', '90'];

function room(seed: number, humans: number, bots: number, options: Partial<ConquestMatchOptions> = {}) {
  return createConquestMatch(seed, {
    events: true,
    seats: AI_PARTIES.slice(0, humans + bots).map((party, index) => ({
      id: `s${index + 1}`,
      name: `Seat ${index + 1}`,
      home: HOMES[index]!,
      party,
      bot: index >= humans,
    })),
    ...options,
  });
}

function editSeat(match: ConquestMatch, id: string, career: Partial<ConquestPlayer>, extra = {}) {
  const seats = match.seats.map((seat) =>
    seat.id === id ? ({ ...seat, ...extra, career: { ...seat.career, ...career } } as ConquestSeat) : seat,
  );
  return { ...match, seats };
}

function withUnrest(match: ConquestMatch, unrest: number): ConquestMatch {
  const provinces = Object.entries(match.provinces).map(([id, p]) => [id, { ...p, unrest }]);
  return { ...match, provinces: Object.fromEntries(provinces) };
}

/** The country in open revolt, one round away from war. */
function onTheBrink(match: ConquestMatch): ConquestMatch {
  return { ...withUnrest(match, 80), crisisTurns: WAR_COUNTDOWN };
}

/** Plays to the end with one person who only passes, checking every bot submission on the way. */
function playOut(start: ConquestMatch): ConquestMatch[] {
  const history = [start];
  while (!history.at(-1)!.isOver) {
    const match = history.at(-1)!;
    for (const { id, career } of match.seats.filter((seat) => seat.bot)) {
      if (career.status !== 'active' && career.status !== 'resistance') continue;
      const { plan, choice, decision } = planBotTurn(match, id);
      expect(conquestPlanError(match, id, plan, choice)).toBeNull();
      if (decision) expect(seatPresidentialError(match, id, decision)).toBeNull();
    }
    history.push(resolveConquestRound(match, { s1: [] }));
  }
  return history;
}

/** A match stored before bots, crisis wars and the shared economy. */
function legacy(match: ConquestMatch): ConquestMatch {
  const { warOnCrisis: _crisis, economy: _economy, ...old } = match;
  return old;
}

describe('online bots', () => {
  for (const warMode of [true, false]) {
    it(`plays full matches with one person and bots, ${warMode ? 'at war' : 'from peace'}`, () => {
      for (let seed = 1; seed <= 6; seed++) {
        const last = playOut(room(seed, 1, 5, { warMode })).at(-1)!;
        expect(last.turn).toBe(last.turnLimit);
        const bots = last.seats.filter((seat) => seat.bot);
        expect(bots).toHaveLength(5);
        expect(bots.some((seat) => seat.score > 0)).toBe(true);
        expect(bots.every((seat) => seat.idleRounds === 0 && !seat.ai)).toBe(true);
        expect(seatView(last, 's1')).not.toHaveProperty('politics');
        for (const province of Object.values(last.provinces)) expect(province).not.toHaveProperty('units');
      }
    });
  }

  it('is deterministic from the seed and the submitted plans', () => {
    expect(playOut(room(9, 1, 3, { warMode: true }))).toEqual(playOut(room(9, 1, 3, { warMode: true })));
  });

  it('never makes a round wait and never lets anyone answer for a bot', () => {
    const match = room(4, 1, 2);
    expect(match.seats.map(isSeatAwaited)).toEqual([true, false, false]);
    expect(isRoundReady(match, ['s1'])).toBe(true);
    const forged = resolveConquestRound(match, { s1: [], s2: [] }, { s2: 1 }, { s2: { choice: 0 } });
    expect(forged).toEqual(resolveConquestRound(match, { s1: [] }));
  });

  it('keeps playing on the timer while its only rival is away', () => {
    let match = room(4, 1, 1);
    for (let round = 0; round <= MATCH_AFK_ROUNDS; round++) match = resolveConquestRound(match, {});
    expect(match.isOver).toBe(false);
    expect(match.seats[0]).toMatchObject({ ai: true });
  });

  it('ends the match once no person is left in the race', () => {
    const match = editSeat(room(4, 1, 3), 's1', { status: 'dead' });
    expect(resolveConquestRound(match, {}).isOver).toBe(true);
  });

  it('decides without rival cards or governments', () => {
    let match = resolveConquestRound(room(3, 2, 2, { warMode: true }), { s1: [], s2: [] });
    match = editSeat(match, 's1', { office: 'presidente' });
    match = resolveConquestRound(match, { s1: [], s2: [] });
    expect(match.seats[0]!.presidency).toBeTruthy();
    const blind = editSeat(match, 's1', {}, { event: null, presidency: null });
    expect(planBotTurn(blind, 's3')).toEqual(planBotTurn(match, 's3'));
  });

  it('answers its presidential card', () => {
    let match = editSeat(room(3, 1, 1), 's2', { office: 'presidente', security: 90 });
    match = resolveConquestRound(match, { s1: [] });
    expect(seatPresidentialCard(match, 's2')).not.toBeNull();
    expect(planBotTurn(match, 's2').decision).toBeDefined();
  });
});

describe('war on crisis online', () => {
  it('warns for a few rounds of crisis before war breaks out', () => {
    let match = room(5, 2, 0);
    for (let turn = 1; turn <= WAR_COUNTDOWN; turn++) {
      match = resolveConquestRound(withUnrest(match, 80), { s1: [], s2: [] });
      expect(match.war).toBeNull();
      expect(seatView(match, 's1').crisisTurns).toBe(turn);
    }
    const stages = match.log.flatMap((entry) => (entry.kind === 'crisis' ? [entry.stage] : []));
    expect(stages).toEqual(['protests', 'riots', 'siege']);
    const war = resolveConquestRound(withUnrest(match, 80), { s1: [], s2: [] });
    expect(war.log).toContainEqual({ turn: match.turn, kind: 'war_outbreak' });
    expect(war).not.toHaveProperty('crisisTurns');
    expect(provinceHolder(war, '50')).toBe('s1');
    expect(provinceHolder(war, '70')).toBe('s2');
    expect(seatView(war, 's1').warMode).toBe(true);
  });

  it('steps back from the brink when the country calms down', () => {
    const calmer = resolveConquestRound(withUnrest({ ...room(5, 2, 0), crisisTurns: 1 }, 10), {});
    expect(calmer.war).toBeNull();
    expect(calmer).not.toHaveProperty('crisisTurns');
  });

  it('gives players who share a home different armies, the best-supported party first', () => {
    const match = onTheBrink(
      createConquestMatch(5, {
        seats: AI_PARTIES.slice(0, 6).map((party, i) => ({ id: `s${i + 1}`, name: 'X', home: '02', party })),
      }),
    );
    const support = match.provinces['02']!.support;
    const war = resolveConquestRound(match, {});
    const holders = Object.values(war.war!.holders);
    expect(new Set(holders).size).toBe(6);
    const strongest = [...match.seats].sort((a, b) => support[b.career.party] - support[a.career.party])[0]!;
    expect(provinceHolder(war, '02')).toBe(strongest.id);
  });

  it('leaves the fallen without an army', () => {
    const match = editSeat(onTheBrink(room(5, 3, 0)), 's2', { status: 'dead' });
    expect(Object.values(resolveConquestRound(match, {}).war!.holders)).not.toContain('s2');
  });
});

describe('shared economy online', () => {
  it('gives every seat the same prices, moved by the sitting president', () => {
    let match = room(6, 3, 0, { events: false });
    expect(match.economy).toEqual(startingEconomy());
    match = resolveConquestRound(editSeat(match, 's2', { office: 'presidente', security: 90 }), {});
    match = resolveConquestRound(match, {});
    const president = match.seats[1]!.presidency!.game.economic;
    expect(match.economy!.inflation).toBeCloseTo(president.inflation, 0);
    const seen = match.seats.map(({ id }) => nationalEconomy(seatView(redactMatchFor(match, id), id)));
    expect(seen[1]).toEqual(seen[0]);
    expect(seen[2]).toEqual(seen[0]);
  });
});

describe('matches from before this version', () => {
  it('finish under the rules they started with', () => {
    let match = withUnrest(legacy(room(8, 2, 0)), 80);
    while (!match.isOver) {
      match = resolveConquestRound(match, { s1: [{ type: 'fundraise' }], s2: [] });
      expect(match.war).toBeNull();
      expect(match.economy).toBeUndefined();
    }
    expect(match.turn).toBe(match.turnLimit);
  });
});
