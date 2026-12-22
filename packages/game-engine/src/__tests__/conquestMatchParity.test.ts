import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  CONQUEST_TRADES,
  PLAYER_PARTY_COLORS,
  conquestPlanError,
  createConquestMatch,
  migrateConquestMatch,
  parseConquestPlan,
  parseConquestVote,
  planBotTurn,
  provinceHolder,
  redactMatchFor,
  resolveConquestRound,
  seatView,
} from '../index.js';
import type { ConquestMatch, ConquestMatchAction, ConquestMatchOptions, ConquestSeat } from '../index.js';
import { splitForces } from '../conquest/forces.js';
import { runOnlineWarSimulation } from '../conquest/multiplayer/simulation.js';
import { CELLS_TO_RISE } from '../conquest/uprising.js';
import { editProvince, editSeat, seat } from './matchEdits.js';

const [HOME, RIVAL_HOME] = ['50', '70'] as const;

function newMatch(options: Partial<ConquestMatchOptions> = {}, seed = 7): ConquestMatch {
  return createConquestMatch(seed, {
    seats: [
      { id: 's1', name: 'Uno', home: HOME, party: 'pj', trade: 'doctor' },
      { id: 's2', name: 'Dos', home: RIVAL_HOME, party: 'ucr', trade: 'union' },
    ],
    ...options,
  });
}

const play = (match: ConquestMatch, s1: ConquestMatchAction[], s2: ConquestMatchAction[] = []) =>
  resolveConquestRound(match, { s1, s2 });
const errorOf = (match: ConquestMatch, action: ConquestMatchAction, id = 's1') =>
  conquestPlanError(match, id, [action])?.error ?? null;
const troopsOf = ({ provinces }: ConquestMatch, id: string) => provinces[id]!.units!;

describe('trades online', () => {
  it('start each seat in the trade its lobby picked, with the first chapter of its life', () => {
    const match = newMatch();
    expect(seat(match, 's1').career).toMatchObject({ path: 'doctor', rank: 0 });
    expect(seat(match, 's1').life!.chapters).toHaveLength(1);
    expect(seat(match, 's2').career.path).toBe('union');
    const plain = createConquestMatch(7, {
      seats: AI_PARTIES.slice(0, 2).map((party, index) => ({
        id: `p${index}`,
        name: 'P',
        home: HOME,
        party,
      })),
    });
    expect(plain.seats[0]!.career.path).toBe('none');
  });

  it('refuse a trade nobody can have', () => {
    const seats = [
      { id: 's1', name: 'Uno', home: HOME, party: 'pj' as const, trade: 'wizard' as 'doctor' },
      { id: 's2', name: 'Dos', home: RIVAL_HOME, party: 'ucr' as const },
    ];
    expect(() => createConquestMatch(1, { seats })).toThrow(/trade/i);
  });

  it('work and change trade for that seat alone', () => {
    const match = editSeat(newMatch(), 's1', { funds: 60 });
    const plain = play(match, []);
    const worked = play(match, [{ type: 'work' }]);
    expect(seat(worked, 's1').career.funds).toBeGreaterThan(seat(plain, 's1').career.funds);
    expect(seat(worked, 's2')).toEqual(seat(plain, 's2'));
    const changed = play(match, [{ type: 'choose_path', path: 'journalist' }]);
    expect(seat(changed, 's1').career.path).toBe('journalist');
    expect(seat(changed, 's1').life!.chapters).toHaveLength(2);
    expect(seat(changed, 's2').life).toEqual(seat(plain, 's2').life);
  });

  it('run a strike once a round, for the seat that called it', () => {
    const calls = (match: ConquestMatch) =>
      match.log.filter((entry) => entry.kind === 'solo' && entry.entry.kind === 'strike');
    const strike = { type: 'signature', province: RIVAL_HOME } as const;
    const called = [1, 2, 3, 4, 5, 6]
      .map((seed) => editSeat(newMatch({}, seed), 's2', { funds: 60, rank: 2, renown: 40 }))
      .map((match) => play(match, [], [strike]))
      .find((match) => seat(match, 's2').life!.strike)!;
    expect(calls(called)).toHaveLength(1);
    expect(seat(called, 's2').life!.strike).toMatchObject({ province: RIVAL_HOME });
    expect(seat(called, 's1').life!.strike).toBeFalsy();
    const crowd: ConquestMatch = {
      ...called,
      seats: [...called.seats, { ...seat(called, 's1'), id: 's3' }],
    };
    expect(play(crowd, []).provinces[RIVAL_HOME]!.unrest).toBe(
      play(called, []).provinces[RIVAL_HOME]!.unrest,
    );
  });
});

describe('force types online', () => {
  const HOLDER = editProvince(newMatch({ warMode: true }), HOME, { troops: 20 });

  it('march only the type a player names, and only what there is of it', () => {
    const units = { army: 5, gendarmerie: 0, police: 6, rebels: 0 };
    const match = editProvince(HOLDER, HOME, { units, troops: 11 });
    const mixed = { ...match, provinces: { ...match.provinces } };
    mixed.provinces[HOME] = { ...mixed.provinces[HOME]!, troops: 11, units };
    const march = (amount: number, unit: 'army' | 'police') =>
      ({ type: 'move_troops', from: HOME, to: '74', amount, unit }) as const;
    expect(errorOf(mixed, march(5, 'army'))).toBeNull();
    expect(errorOf(mixed, march(6, 'army'))).toBe('bad_amount');
    const next = play(mixed, [march(5, 'army')]);
    expect(troopsOf(next, HOME).police).toBe(6);
  });

  it('keep a rival’s army out of reach, whatever the office', () => {
    const president = editSeat(HOLDER, 's1', { office: 'presidente', funds: 90, security: 90 });
    expect(errorOf(president, { type: 'train_troops', province: RIVAL_HOME })).toBe('not_commanded');
    expect(errorOf(president, { type: 'train_troops', province: '14' })).toBeNull();
    const move = { type: 'move_troops', from: RIVAL_HOME, to: '46', amount: 1 } as const;
    expect(errorOf(president, move)).toBe('not_commanded');
  });

  it('count the same as their total after rounds of war', () => {
    let match = newMatch({ warMode: true, events: true }, 3);
    match = { ...match, seats: match.seats.map((entry) => ({ ...entry, bot: true })) };
    match = { ...match, seats: [...match.seats, { ...match.seats[0]!, id: 's3', bot: false }] };
    for (let round = 0; round < 10; round++) match = resolveConquestRound(match, { s3: [] });
    for (const { troops, units } of Object.values(match.provinces))
      expect(Object.values(units!).reduce((sum, count) => sum + count, 0)).toBe(troops);
  });

  it('train in peacetime with the chain of command of the solo game', () => {
    const match = editSeat(newMatch(), 's1', { office: 'gobernador', funds: 60 });
    const drill = { type: 'train_troops', province: HOME } as const;
    expect(errorOf(match, drill)).toBeNull();
    expect(errorOf(match, drill, 's2')).toBe('not_commanded');
    const next = play(match, [drill]);
    expect(next.war).toBeNull();
    expect(next.provinces[HOME]!.troops).toBeGreaterThan(match.provinces[HOME]!.troops);
  });
});

describe('uprisings online', () => {
  /** A seat with every cell planted in a province that will follow it, or in one that will not. */
  function plotted(unrest: number, support: number, seed = 7): ConquestMatch {
    const party = { pj: support, ucr: 100 - support };
    const base = newMatch({}, seed).provinces[HOME]!;
    const rest = Object.fromEntries(Object.keys(base.support).map((id) => [id, 0]));
    const match = editProvince(newMatch({}, seed), HOME, {
      unrest,
      troops: unrest > 50 ? 1 : 40,
      support: { ...rest, ...party } as typeof base.support,
    });
    return editSeat(match, 's1', { renown: 90, funds: 80 }, { cells: CELLS_TO_RISE });
  }
  const rise = [{ type: 'civil_war' as const }];

  it('split a country at peace: the rebel holds its province and the others raise their armies', () => {
    const next = play(plotted(95, 70), rise);
    expect(seat(next, 's1')).toMatchObject({ career: { status: 'resistance' } });
    expect(seat(next, 's1').cells).toBeUndefined();
    expect(next.provinces[HOME]!.force).toBe('resistance');
    expect(provinceHolder(next, HOME)).toBe('s1');
    expect(provinceHolder(next, RIVAL_HOME)).toBe('s2');
    expect(next.log).toContainEqual({ turn: 1, kind: 'civil_war', seat: 's1' });
    expect(next.log).toContainEqual({ turn: 1, kind: 'war_outbreak' });
  });

  it('end the race of whoever is crushed, and nobody else’s peace', () => {
    const next = play(plotted(0, 0), rise);
    expect(seat(next, 's1').career.status).toBe('eliminated');
    expect(next.war).toBeNull();
    expect(seat(next, 's2').career.status).toBe('active');
    expect(next.isOver).toBe(false);
  });

  it('are checked without telling how the battle will go', () => {
    const answers = [plotted(0, 0), plotted(95, 70)].map((match) =>
      [1, 2, 3].map((seed) => conquestPlanError({ ...match, seed }, 's1', [...rise, { type: 'fundraise' }])),
    );
    expect(answers.flat().every((answer) => answer === null)).toBe(true);
  });

  it('need cells or a province of one’s own, and a room where war is possible', () => {
    const match = editSeat(newMatch(), 's1', { renown: 90, funds: 80 });
    expect(errorOf(match, { type: 'organize_cell' })).toBeNull();
    expect(errorOf(match, { type: 'civil_war' })).not.toBeNull();
    const { warOnCrisis: _agreed, ...peaceful } = plotted(95, 70);
    expect(errorOf(peaceful, { type: 'civil_war' })).toBe('war_disabled');
    expect(errorOf(peaceful, { type: 'organize_cell' })).not.toBeNull();
  });

  it('are a real gamble that bots take in some rooms, while most calm rooms stay calm', () => {
    const report = runOnlineWarSimulation(150, { events: true, warMode: false });
    expect(report.risingsPerMatch).toBeGreaterThan(0.05);
    expect(report.warRate).toBeLessThan(0.2);
    const long = runOnlineWarSimulation(150, {
      events: true,
      warMode: true,
      turnLimit: 40,
      styles: ['plotter', 'politician', 'builder'],
    });
    expect(long.risingsPerMatch).toBeGreaterThan(0.1);
    expect(long.risingWonRate).toBeGreaterThan(0.17);
    expect(long.risingWonRate).toBeLessThan(0.55);
  }, 90_000);
});

describe('what a rival can see', () => {
  const secretive = () => {
    const match = editSeat(
      newMatch({ events: true }),
      's1',
      { funds: 73, heat: 41, security: 87, supplies: 61, renown: 90 },
      { cells: 3 },
    );
    const owner = seat(match, 's1');
    const politics: ConquestSeat['politics'] = {
      ...owner.politics!,
      vote: 'ucr',
      momentum: 7,
      nominees: { [HOME]: 'Fulana' },
      followUp: { cardId: 'vote_leaked', due: 9 },
    };
    const log: ConquestMatch['log'] = [
      { turn: 1, kind: 'solo', seat: 's1', entry: { turn: 1, kind: 'cells_exposed', province: HOME } },
      { turn: 1, kind: 'skipped', seat: 's1', action: 'organize_cell', error: 'needs_funds' },
      { turn: 1, kind: 'event', seat: 's1', cardId: 'vote_leaked', province: HOME, choice: 0 },
      { turn: 1, kind: 'solo', seat: 's1', entry: { turn: 1, kind: 'line', line: 'left' } as never },
    ];
    return { ...editSeat(match, 's1', {}, { politics }), log };
  };

  it('leaves out money, police file, guards, cells, life, vote, campaign and party business', () => {
    const shown = seat(redactMatchFor(secretive(), 's2'), 's1');
    expect(shown.career).toMatchObject({ funds: 0, heat: 0, security: 0, supplies: 0, renown: 90 });
    for (const secret of ['cells', 'life', 'politics']) expect(shown).not.toHaveProperty(secret);
    expect(shown.event).toBeNull();
    expect(shown.presidency).toBeNull();
  });

  it('keeps the lines that give a secret away for their owner', () => {
    const match = secretive();
    expect(redactMatchFor(match, 's2').log).toEqual([match.log[3]]);
    expect(redactMatchFor(match, 's1').log).toEqual(match.log);
  });

  it('shows the owner everything of theirs, and nobody the dice or the real mood', () => {
    const match = secretive();
    const own = redactMatchFor(match, 's1');
    expect(seat(own, 's1')).toEqual(seat(match, 's1'));
    expect(own.seed).toBe(0);
    expect(own.politics!.season).toBeDefined();
    expect(own.politics).not.toHaveProperty('backing');
  });

  it('lets a bot decide without it', () => {
    const match = secretive();
    const bots = { ...match, seats: match.seats.map((entry) => ({ ...entry, bot: entry.id === 's2' })) };
    const blind = redactMatchFor(bots, 's2');
    const stripped = {
      ...bots,
      seats: bots.seats.map((entry) => (entry.id === 's1' ? seat(blind, 's1') : entry)),
    };
    expect(planBotTurn(stripped, 's2')).toEqual(planBotTurn(bots, 's2'));
  });
});

describe('matches stored by earlier versions', () => {
  /** The shape matches had before trades, politics and force types came online. */
  function stored(match: ConquestMatch): ConquestMatch {
    const { politics: _politics, ...rest } = match;
    const provinces = Object.fromEntries(
      Object.entries(match.provinces).map(([id, { units: _units, ...province }]) => [id, province]),
    );
    const seats = match.seats.map(({ life: _life, politics: _own, cells: _cells, ...old }) => old);
    return { ...rest, provinces, seats };
  }

  it.each([true, false])('gain what they lack and play on to the end (at war: %s)', (warMode) => {
    let match = stored(newMatch({ warMode, events: true }));
    const ready = migrateConquestMatch(match);
    expect(ready.provinces[HOME]!.units).toEqual(splitForces(match.provinces[HOME]!));
    expect(ready.politics!.government).not.toBeNull();
    expect(ready.seats.every(({ life, politics }) => life && politics)).toBe(true);
    expect(migrateConquestMatch(ready)).toBe(ready);
    expect(resolveConquestRound(match, {})).toEqual(resolveConquestRound(ready, {}));
    while (!match.isOver) match = resolveConquestRound(match, { s1: [{ type: 'fundraise' }], s2: [] });
    expect(match.turn).toBe(match.turnLimit);
  });

  it('keep their president in office, with no other government beside them', () => {
    const governed = editSeat(newMatch(), 's1', { office: 'presidente' });
    expect(migrateConquestMatch(stored(governed)).politics!.government).toBeNull();
  });

  it('can be read and checked before they are brought up to date', () => {
    const match = stored(newMatch({ warMode: true, events: true }));
    expect(seatView(match, 's1').politics).toBeUndefined();
    expect(() => redactMatchFor(match, 's1')).not.toThrow();
    expect(conquestPlanError(match, 's1', [{ type: 'militate', province: HOME }])).toBeNull();
  });
});

describe('untrusted online input', () => {
  it('rebuilds every order from its known fields', () => {
    const orders = [
      { type: 'choose_path', path: 'doctor', rank: 5 },
      { type: 'move_troops', from: HOME, to: '74', amount: 3, unit: 'army', free: true },
    ];
    expect(parseConquestPlan(orders)).toEqual([
      { type: 'choose_path', path: 'doctor' },
      { type: 'move_troops', from: HOME, to: '74', amount: 3, unit: 'army' },
    ]);
    for (const bad of [
      { type: 'choose_path', path: 'wizard' },
      { type: 'economic_measure', measure: 'default' },
      { type: 'state_of_siege', active: 'yes' },
      { type: 'move_troops', from: HOME, to: '74', amount: 1e9 },
      { type: 'signature', province: '__proto__' },
      { type: 'resolve_event', choice: 0 },
    ])
      expect(parseConquestPlan([bad])).toBeNull();
  });

  it('reads a ballot for a party of the country, or a blank one', () => {
    expect(parseConquestVote({ ballot: 'pj', weight: 9 })).toBe('pj');
    expect(parseConquestVote({ ballot: 'blank' })).toBe('blank');
    for (const bad of [null, 'pj', {}, { ballot: 'nobody' }, { ballot: ['pj'] }])
      expect(parseConquestVote(bad)).toBeNull();
  });
});

describe('size of a stored match', () => {
  it('stays bounded in the longest and fullest room', () => {
    let match = createConquestMatch(11, {
      turnLimit: 40,
      warMode: true,
      events: true,
      seats: AI_PARTIES.map((party, index) => ({
        id: `seat-${index}`,
        name: 'N'.repeat(24),
        home: [HOME, RIVAL_HOME, '14', '82', '06', '90'][index]!,
        party,
        trade: CONQUEST_TRADES[index]!,
        bot: index > 0,
      })),
    });
    let largest = 0;
    while (!match.isOver) {
      match = resolveConquestRound(match, { 'seat-0': [{ type: 'fundraise' }] });
      largest = Math.max(largest, JSON.stringify(match).length);
    }
    expect(largest).toBeLessThan(60_000);
  });
});

describe('founded parties and the government', () => {
  it('never puts a party founded in the lobby in office on the first turn', () => {
    const seats = [
      { id: 'a', name: 'Ana', home: '50', party: 'pj' as const },
      { id: 'b', name: 'Beto', home: '70', party: 'ucr' as const },
    ];
    const ruling = createConquestMatch(9, { seats }).politics!.government!.party;
    const founded = { name: 'Fuerza Cuyo', color: PLAYER_PARTY_COLORS[0]! };
    const other = seats.find(({ party }) => party !== ruling)!;
    const match = createConquestMatch(9, {
      seats: [
        { ...other, id: 'a', party: ruling, founded },
        { ...other, id: 'b' },
      ],
    });
    expect(match.politics!.government!.party).not.toBe(ruling);
    expect(match.politics!.government!.name).toBe(
      match.politics!.candidates[match.politics!.government!.party],
    );
  });
});
