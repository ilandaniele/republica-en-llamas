import { describe, expect, it } from 'vitest';
import {
  ALLIANCE_TERMS,
  CONQUEST_PROVINCE_IDS,
  GOVERNOR_DUES,
  INTERNAL_COST,
  applyConquestAction,
  conquestActionError,
  createConquestGame,
  endConquestTurn,
  heldProvinces,
  leaveCost,
  presidentialAllies,
  presidentialContenders,
  projectElection,
  regionOf,
  triggerConquestEvent,
} from '../index.js';
import type { ConquestPlayer, ConquestPolitics, ConquestProvince, ConquestState } from '../index.js';

const HOME = '14';

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withPolitics(state: ConquestState, politics: Partial<ConquestPolitics>): ConquestState {
  return { ...state, politics: { ...state.politics!, ...politics } };
}

/** The founder's party with a footing everywhere, as after some years of work. */
function founder(seed = 7): ConquestState {
  const game = createConquestGame(seed, { playerName: 'Ana', home: HOME });
  const founded = applyConquestAction(game, {
    type: 'found_party',
    name: 'Frente Serrano',
    color: '#14b8a6',
  });
  const provinces = Object.fromEntries(
    Object.entries(founded.provinces).map(([id, p]) => [
      id,
      {
        ...p,
        support: { libertarios: 15, pj: 20, ucr: 15, pro: 10, izquierda: 10, provinciales: 10, player: 20 },
      },
    ]),
  ) as Record<string, ConquestProvince>;
  return withPlayer({ ...founded, provinces, actionPoints: 2 }, { funds: 100, renown: 50 });
}

const supportIn = (state: ConquestState, id: string) => state.provinces[id]!.support.player;

describe('party line', () => {
  it('belongs to the founder who leads the party', () => {
    const line = { type: 'set_line', line: 'popular' } as const;
    const member = withPlayer(createConquestGame(7, { playerName: 'A', home: HOME }), { party: 'pj' });
    expect(conquestActionError(member, line)).toBe('needs_own_party');
    expect(conquestActionError(withPolitics(founder(), { leads: false }), line)).toBe('not_leader');
    expect(conquestActionError(founder(), { type: 'set_line', line: 'moderate' })).toBe('bad_line');
    expect(conquestActionError(founder(), line)).toBeNull();
  });

  it('gains in some regions and loses in others', () => {
    const before = founder();
    const after = applyConquestAction(before, { type: 'set_line', line: 'liberal' });
    for (const id of CONQUEST_PROVINCE_IDS) {
      const moved = supportIn(after, id) - supportIn(before, id);
      const expected = { centre: 1, cuyo: 1, north: -1, patagonia: -1, metro: 0 }[regionOf(id)];
      expect(Math.sign(Math.round(moved)), id).toBe(expected);
    }
  });

  it('cannot be flipped for profit: it waits, costs renown and undoes the old appeal', () => {
    const start = founder();
    const popular = applyConquestAction(start, { type: 'set_line', line: 'popular' });
    expect(popular.player.renown).toBe(50);
    expect(conquestActionError(popular, { type: 'set_line', line: 'liberal' })).toBe('line_cooldown');
    const later = { ...popular, turn: popular.politics!.lineReadyAt };
    const back = applyConquestAction(later, { type: 'set_line', line: 'moderate' });
    expect(back.player.renown).toBe(45);
    for (const id of CONQUEST_PROVINCE_IDS)
      expect(Math.abs(supportIn(back, id) - supportIn(start, id)), id).toBeLessThan(0.7);
  });
});

describe('alliances with terms', () => {
  it('charges each kind of deal its own price', () => {
    const game = founder();
    for (const terms of ['program', 'treasury'] as const) {
      const allied = applyConquestAction(game, { type: 'alliance', party: 'ucr', terms });
      expect(allied.player.funds).toBe(100 - ALLIANCE_TERMS[terms].cost);
      expect(allied.politics!.pacts).toEqual({ ucr: terms });
    }
    const forged = { type: 'alliance', party: 'ucr', terms: 'constructor' } as never;
    expect(conquestActionError(game, forged)).toBe('bad_party');
  });

  it('pays money allies every turn and loses them when it cannot', () => {
    const allied = applyConquestAction(founder(), { type: 'alliance', party: 'ucr', terms: 'treasury' });
    const rich = endConquestTurn(allied);
    expect(rich.player.funds).toBe(allied.player.funds - ALLIANCE_TERMS.treasury.upkeep);
    const broke = endConquestTurn(withPlayer(allied, { funds: 0 }));
    expect(broke.player.allies).toEqual([]);
    expect(broke.log).toContainEqual({ turn: 1, kind: 'pact_broken', party: 'ucr', reason: 'funds' });
  });

  it('breaks a shared programme over a change of line or a vote against it', () => {
    const allied = applyConquestAction(founder(), { type: 'alliance', party: 'ucr', terms: 'program' });
    const turned = applyConquestAction(allied, { type: 'set_line', line: 'federal' });
    expect(turned.player.allies).toEqual([]);
    expect(turned.log.at(-1)).toMatchObject({ kind: 'pact_broken', reason: 'line' });
    const loyal = applyConquestAction({ ...allied, turn: 3 }, { type: 'cast_vote', ballot: 'ucr' });
    expect(loyal.player.allies).toEqual(['ucr']);
    const traitor = applyConquestAction({ ...allied, turn: 3 }, { type: 'cast_vote', ballot: 'pj' });
    expect(traitor.player.allies).toEqual([]);
  });

  it('may lose allies after a defeat, but not the ones without terms', () => {
    const outcomes = Array.from({ length: 40 }, (_, seed) => {
      const beaten = withPlayer(founder(seed), {
        candidacy: 'intendente',
        allies: ['ucr', 'izquierda'],
        renown: 0,
      });
      const provinces = {
        ...beaten.provinces,
        [HOME]: {
          ...beaten.provinces[HOME]!,
          support: { ...beaten.provinces[HOME]!.support, player: 0, pj: 60 },
        },
      };
      return endConquestTurn(withPolitics({ ...beaten, turn: 3, provinces }, { pacts: { ucr: 'program' } }))
        .player.allies;
    });
    expect(outcomes.every((allies) => allies.includes('izquierda'))).toBe(true);
    const kept = outcomes.filter((allies) => allies.includes('ucr')).length;
    expect(kept).toBeGreaterThan(10);
    expect(kept).toBeLessThan(40);
  });

  it('does not make a bigger partner give up its own candidate', () => {
    const rival = { ...founder().player, office: 'gobernador', candidacy: 'presidente' } as const;
    const bid = (own: number) => {
      const game = withPlayer(founder(), { ...rival, allies: ['ucr'] });
      const provinces = Object.fromEntries(
        Object.entries(game.provinces).map(([id, p]) => [
          id,
          { ...p, support: { ...p.support, player: own } },
        ]),
      );
      return { ...game, provinces };
    };
    const runs = (state: ConquestState) => presidentialContenders(state).map(({ party }) => party);
    expect(runs(bid(5))).toContain('ucr');
    expect(runs(bid(30))).not.toContain('ucr');
    expect(presidentialAllies(bid(5))).toEqual([]);
    expect(presidentialAllies(bid(30))).toEqual(['ucr']);
  });

  it('can be ended by the player to make room', () => {
    const allied = applyConquestAction(founder(), { type: 'alliance', party: 'ucr' });
    const free = applyConquestAction(allied, { type: 'break_alliance', party: 'ucr' });
    expect(free.player).toMatchObject({ allies: [], renown: 47 });
    expect(conquestActionError({ ...free, actionPoints: 1 }, { type: 'break_alliance', party: 'ucr' })).toBe(
      'no_pact',
    );
  });
});

describe('internal elections', () => {
  const challenged = (seed: number, renown: number) =>
    triggerConquestEvent(withPlayer(founder(seed), { renown }), 'internal_election');
  const compete = (seed: number, renown: number) =>
    applyConquestAction(challenged(seed, renown), { type: 'resolve_event', choice: 0 });
  const winRate = (renown: number) =>
    Array.from({ length: 60 }, (_, seed) => compete(seed, renown)).filter((game) => game.politics!.leads)
      .length / 60;

  it('come up every eight turns', () => {
    const due = withPolitics({ ...founder(), turn: 8 }, { internalDue: 9 });
    expect(endConquestTurn(due).pendingEvent!.cardId).toBe('internal_election');
    const settled = applyConquestAction(endConquestTurn(due), { type: 'resolve_event', choice: 1 });
    expect(settled.politics).toMatchObject({ leads: true, internalDue: 17 });
  });

  it('can be won by a rival, less often against a well-known founder', () => {
    expect(winRate(10)).toBeGreaterThan(0.2);
    expect(winRate(10)).toBeLessThan(0.7);
    expect(winRate(100)).toBeGreaterThan(winRate(10));
  });

  it('cost the loser the party vote until they win one back', () => {
    const lost = Array.from({ length: 60 }, (_, seed) => compete(seed, 10)).find(
      (game) => !game.politics!.leads,
    )!;
    const leading = withPolitics(lost, { leads: true });
    expect(projectElection(lost, 'intendente').share).toBeLessThan(
      projectElection(leading, 'intendente').share,
    );
    expect(conquestActionError(leading, { type: 'call_internal' })).toBe('already_leader');
    const retried = applyConquestAction(lost, { type: 'call_internal' });
    expect(retried.player.funds).toBe(lost.player.funds - INTERNAL_COST);
    expect(retried.log.at(-1)).toMatchObject({ kind: 'internal' });
  });
});

describe('candidates for governor', () => {
  const nominate = (province: string) => ({ type: 'nominate_governor', province }) as const;

  it('need a base in the province, and the founder keeps home', () => {
    const game = founder();
    expect(conquestActionError(game, nominate(HOME))).toBe('own_province');
    expect(conquestActionError(game, nominate('82'))).toBeNull();
    expect(conquestActionError(game, nominate('99'))).toBe('out_of_reach');
    const unknown = structuredClone(game);
    unknown.provinces['82']!.support.player = 2;
    expect(conquestActionError(unknown, nominate('82'))).toBe('needs_base');
    const named = applyConquestAction(game, nominate('82'));
    expect(named.politics!.nominees['82']).toBeTruthy();
    expect(conquestActionError(named, nominate('82'))).toBe('has_nominee');
    const full = withPolitics(game, { nominees: { '82': 'A', '30': 'B', '42': 'C' } });
    expect(conquestActionError(full, nominate('06'))).toBe('max_nominees');
  });

  it('win and hold the province for the party, or step aside', () => {
    const game = withPolitics(
      { ...founder(), turn: 3 },
      { nominees: { '82': 'Ana Ruiz', '90': 'Luis Paz' } },
    );
    game.provinces['90'] = {
      ...game.provinces['90']!,
      support: { ...game.provinces['90']!.support, pj: 60, player: 5 },
    };
    const after = endConquestTurn(game);
    expect(after.provinces['82']!.governor).toBe('player');
    expect(after.politics!.nominees).toEqual({ '82': 'Ana Ruiz' });
    expect(after.log).toContainEqual({
      turn: 4,
      kind: 'governor_race',
      province: '90',
      name: 'Luis Paz',
      won: false,
    });
    expect(heldProvinces(after)).toEqual(['82']);
  });

  it('send dues while they govern', () => {
    const game = withPolitics(founder(), { nominees: { '82': 'Ana Ruiz' } });
    const held: ConquestState = {
      ...game,
      provinces: { ...game.provinces, '82': { ...game.provinces['82']!, governor: 'player' } },
    };
    const gain = endConquestTurn(held).player.funds - endConquestTurn(game).player.funds;
    expect(gain).toBeGreaterThan(0);
    expect(gain).toBeLessThanOrEqual(GOVERNOR_DUES);
  });
});

describe('leaving a party', () => {
  const leave = { type: 'leave_party' } as const;
  const member = () => {
    const game = createConquestGame(7, { playerName: 'Ana', home: HOME });
    const joined = applyConquestAction(game, { type: 'join_party', party: 'ucr' });
    return withPolitics(
      withPlayer(joined, {
        renown: 50,
        office: 'diputado',
        candidacy: 'gobernador',
        allies: ['pro'],
        funds: 90,
      }),
      { momentum: 4, pacts: { pro: 'treasury' } },
    );
  };

  it('costs renown, votes at home, the candidacy, the allies and the campaign, but not the seat', () => {
    const before = member();
    const after = applyConquestAction(before, leave);
    expect(after.player).toMatchObject({ party: null, candidacy: null, allies: [], office: 'diputado' });
    expect(after.player.renown).toBe(50 + leaveCost(before).renown!);
    expect(after.politics).toMatchObject({ momentum: 0, pacts: {} });
    expect(after.provinces[HOME]!.support.ucr).toBeLessThan(before.provinces[HOME]!.support.ucr);
    expect(after.provinces['02']).toEqual(before.provinces['02']);
    expect(after.actionPoints).toBe(before.actionPoints - 1);
    expect(after.log.at(-1)).toMatchObject({ kind: 'left_party', party: 'ucr', name: null });
  });

  it('costs a civilian less than somebody with a seat', () => {
    const seated = member();
    const civilian = withPlayer(seated, { office: 'civilian' });
    expect(leaveCost(civilian).renown).toBeGreaterThan(leaveCost(seated).renown!);
  });

  it('leaves the player free to join another party', () => {
    const alone = applyConquestAction({ ...member(), actionPoints: 2 }, leave);
    const after = applyConquestAction(alone, { type: 'join_party', party: 'pj' });
    expect(after.player.party).toBe('pj');
    expect(after.player.renown).toBeLessThan(50);
  });

  it('dissolves a founded party with everything it had', () => {
    const own = founder();
    const ruling = {
      ...own,
      provinces: { ...own.provinces, '02': { ...own.provinces['02']!, governor: 'player' as const } },
    };
    const before = withPolitics(ruling, {
      nominees: { '02': 'Alguien' },
      vote: 'player',
      wear: { player: 3 },
    });
    const after = applyConquestAction(before, leave);
    expect(after.playerParty).toBeNull();
    expect(after.politics).toMatchObject({ nominees: {}, vote: null, wear: {} });
    expect(after.log.at(-1)).toMatchObject({ kind: 'left_party', name: 'Frente Serrano' });
    for (const province of Object.values(after.provinces)) {
      expect(province.governor).not.toBe('player');
      expect(province.support.player).toBe(0);
      const total = Object.values(province.support).reduce((sum, share) => sum + share, 0);
      expect(total).toBeCloseTo(100, 5);
    }
    const again = applyConquestAction(after, { type: 'found_party', name: 'Otro', color: '#14b8a6' });
    expect(again.playerParty?.name).toBe('Otro');
  });

  it('keeps going to the end of the turn as an independent', () => {
    const alone = applyConquestAction(member(), leave);
    expect(endConquestTurn(alone).turn).toBe(alone.turn + 1);
  });

  it('is refused to presidents, independents, fighters and online seats', () => {
    const { politics: _politics, ...online } = member();
    const error = (state: ConquestState) => conquestActionError(state, leave);
    expect(error(withPlayer(member(), { office: 'presidente' }))).toBe('party_in_government');
    expect(error(withPlayer(member(), { party: null }))).toBe('needs_party');
    expect(error(withPlayer(member(), { status: 'resistance' }))).toBe('not_active');
    expect(error(online as ConquestState)).toBe('politics_off');
  });
});
