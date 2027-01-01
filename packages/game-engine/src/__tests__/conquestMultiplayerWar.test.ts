import { describe, expect, it } from 'vitest';
import {
  CAPITAL,
  CONQUEST_COSTS,
  PLAYER_PARTY_COLORS,
  armyTroops,
  commandedBy,
  conquestPlanError,
  createConquestMatch,
  customParties,
  defaultEventChoice,
  eventChoiceError,
  getConquestCard,
  leaveConquestMatch,
  parseConquestMatchAction,
  parseEventChoice,
  parseFoundedParty,
  provinceHolder,
  resolveConquestRound,
  seatEventView,
  seatStrongholds,
  seatView,
  turnPoints,
} from '../index.js';
import type { ConquestMatch, ConquestMatchLogEntry, ConquestSeatOptions } from '../index.js';
import { holdMatchElections } from '../conquest/multiplayer/elections.js';
import { settleWar, toppleSeat } from '../conquest/multiplayer/war.js';
import { editSeat, editProvince, seat } from './matchEdits.js';

const HOME_1 = '50';
const HOME_2 = '70';

function seats(overrides: Partial<ConquestSeatOptions>[] = []): ConquestSeatOptions[] {
  return [
    { id: 's1', name: 'Uno', home: HOME_1, party: 'pj', ...overrides[0] },
    { id: 's2', name: 'Dos', home: HOME_2, party: 'ucr', ...overrides[1] },
  ];
}

function warMatch(seed = 7, events = false): ConquestMatch {
  return createConquestMatch(seed, { seats: seats(), warMode: true, events });
}

function withHolders(match: ConquestMatch, holders: Record<string, string>): ConquestMatch {
  return { ...match, war: { holders } };
}

const battles = (match: ConquestMatch) =>
  match.log.filter(
    (entry): entry is Extract<ConquestMatchLogEntry, { kind: 'battle' }> => entry.kind === 'battle',
  );

describe('war setup', () => {
  it('gives every seat its home garrison as its own army', () => {
    const match = warMatch();
    expect(match.war).toEqual({ holders: { [HOME_1]: 's1', [HOME_2]: 's2' } });
    expect(commandedBy(match, 's1')).toEqual([HOME_1]);
    expect(armyTroops(match, 's2')).toBe(match.provinces[HOME_2]!.troops);
    expect(seatView(match, 's1').warMode).toBe(true);
  });

  it('needs distinct homes in war rooms and stays off by default', () => {
    expect(() => createConquestMatch(1, { seats: seats([{}, { home: HOME_1 }]), warMode: true })).toThrow(
      /home/,
    );
    const peaceful = createConquestMatch(1, { seats: seats([{}, { home: HOME_1 }]) });
    expect(peaceful.war).toBeNull();
    expect(commandedBy(peaceful, 's1')).toEqual([]);
    expect(conquestPlanError(peaceful, 's1', [{ type: 'develop_supplies' }])?.error).toBe('war_disabled');
  });

  it('lets presidents lead every unheld state province and governors their home, like solo', () => {
    let match = editSeat(warMatch(), 's1', { office: 'presidente' });
    match = editSeat(match, 's2', { office: 'gobernador' });
    match = withHolders(match, {});
    const president = commandedBy(match, 's1');
    expect(president).toContain(CAPITAL);
    expect(president).toContain(HOME_2);
    expect(commandedBy(match, 's2')).toEqual([HOME_2]);
    match = withHolders(match, { [HOME_2]: 's2' });
    expect(commandedBy(match, 's1')).not.toContain(HOME_2);
  });

  it('accepts war orders in the plan schema', () => {
    expect(
      parseConquestMatchAction({ type: 'move_troops', from: HOME_1, to: HOME_2, amount: 3, x: 1 }),
    ).toEqual({
      type: 'move_troops',
      from: HOME_1,
      to: HOME_2,
      amount: 3,
    });
    expect(parseConquestMatchAction({ type: 'develop_supplies', funds: 99 })).toEqual({
      type: 'develop_supplies',
    });
    expect(parseEventChoice(1)).toBe(1);
    expect(parseEventChoice('1')).toBeNull();
  });
});

describe('war orders', () => {
  it('trains troops and develops supplies only where the seat commands, paying the solo costs', () => {
    const match = editSeat(warMatch(), 's1', { funds: 40 });
    const troops = match.provinces[HOME_1]!.troops;
    const next = resolveConquestRound(match, {
      s1: [{ type: 'train_troops', province: HOME_1 }, { type: 'develop_supplies' }],
      s2: [],
    });
    expect(next.provinces[HOME_1]!.troops).toBe(troops + 3);
    expect(seat(next, 's1').career.supplies).toBe(20);
    expect(conquestPlanError(match, 's1', [{ type: 'train_troops', province: HOME_2 }])?.error).toBe(
      'not_commanded',
    );
    const broke = editSeat(match, 's1', { funds: CONQUEST_COSTS.train - 1 });
    expect(conquestPlanError(broke, 's1', [{ type: 'train_troops', province: HOME_1 }])?.error).toBe(
      'needs_funds',
    );
  });

  it('checks adjacency and keeps a garrison behind', () => {
    const match = editProvince(warMatch(), HOME_1, { troops: 5 });
    const move = (to: string, amount: number) => [{ type: 'move_troops' as const, from: HOME_1, to, amount }];
    expect(conquestPlanError(match, 's1', move('94', 1))?.error).toBe('not_adjacent');
    expect(conquestPlanError(match, 's1', move(HOME_2, 5))?.error).toBe('bad_amount');
    expect(conquestPlanError(match, 's1', move(HOME_2, 4))).toBeNull();
  });

  it('fights rival armies with the solo dice and hands the province over on a win', () => {
    let won: ConquestMatch | null = null;
    for (let seed = 1; seed < 30 && !won; seed++) {
      let match = editProvince(warMatch(seed), HOME_1, { troops: 20 });
      match = editProvince(match, HOME_2, { troops: 1 });
      const next = resolveConquestRound(match, {
        s1: [{ type: 'move_troops', from: HOME_1, to: HOME_2, amount: 19 }],
        s2: [],
      });
      const [battle] = battles(next);
      expect(battle).toMatchObject({ attacker: { seat: 's1' }, defender: { seat: 's2', force: 'state' } });
      if (battle!.won) won = next;
    }
    expect(won).not.toBeNull();
    expect(provinceHolder(won!, HOME_2)).toBe('s1');
    expect(commandedBy(won!, 's2')).toEqual([]);
    expect(seat(won!, 's1').career.supplies).toBe(0);
  });

  it('is deterministic for the same seed and orders', () => {
    const match = editProvince(warMatch(3), HOME_1, { troops: 9 });
    const plans = { s1: [{ type: 'move_troops' as const, from: HOME_1, to: HOME_2, amount: 8 }], s2: [] };
    expect(resolveConquestRound(match, plans)).toEqual(resolveConquestRound(match, plans));
  });

  it('checks plans without rolling battles, so the answer never depends on the hidden seed', () => {
    let match = editProvince(warMatch(), HOME_1, { troops: 20 });
    match = editProvince(match, HOME_2, { troops: 1 });
    const plan = [
      { type: 'move_troops' as const, from: HOME_1, to: HOME_2, amount: 10 },
      { type: 'move_troops' as const, from: HOME_2, to: '46', amount: 1 },
    ];
    const answers = [1, 2, 3, 4].map((seed) => conquestPlanError({ ...match, seed }, 's1', plan));
    expect(answers.every((answer) => answer?.error === 'not_commanded' && answer.index === 1)).toBe(true);
  });

  it('moves freely into friendly provinces', () => {
    let match = editSeat(warMatch(), 's1', { office: 'presidente' });
    match = withHolders(editProvince(match, '42', { troops: 6 }), { [HOME_1]: 's1' });
    const before = match.provinces[HOME_1]!.troops;
    const next = resolveConquestRound(match, {
      s1: [{ type: 'move_troops', from: '42', to: HOME_1, amount: 5 }],
      s2: [],
    });
    expect(next.provinces[HOME_1]!.troops).toBe(before + 5);
    expect(battles(next)).toEqual([]);
  });
});

describe('rebels, coups and the resistance', () => {
  it('lets rebel forces attack seat armies with the solo AI and drops lost provinces', () => {
    let match = editProvince(warMatch(5), '74', { force: 'rebels', troops: 12, unrest: 80 });
    match = editProvince(match, HOME_1, { troops: 1 });
    match = editProvince(match, HOME_2, { troops: 30 });
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    const attack = battles(next).find((entry) => entry.to === HOME_1);
    expect(attack).toMatchObject({ attacker: { force: 'rebels', seat: null }, defender: { seat: 's1' } });
    if (attack!.won) {
      expect(next.provinces[HOME_1]!.force).toBe('rebels');
      expect(provinceHolder(next, HOME_1)).toBeNull();
    }
  });

  it('topples a president who loses the capital: the seat resists from its army', () => {
    let match = editSeat(warMatch(), 's1', { office: 'presidente' });
    match = editProvince(match, CAPITAL, { force: 'rebels', troops: 2 });
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    const toppled = seat(next, 's1');
    expect(toppled.career).toMatchObject({ status: 'resistance', office: 'civilian' });
    expect(next.provinces[HOME_1]!.force).toBe('resistance');
    expect(next.provinces[HOME_2]!.force).toBe('state');
    expect(next.provinces['14']!.force).toBe('rebels');
    expect(next.log).toContainEqual(expect.objectContaining({ kind: 'uprising', seat: 's1' }));
    expect(conquestPlanError(next, 's1', [{ type: 'run_for_office' }])?.error).toBe('not_active');
    expect(conquestPlanError(next, 's1', [{ type: 'fundraise' }])).toBeNull();
  });

  it('gives a toppled seat without an army a fresh base', () => {
    let match = withHolders(editSeat(warMatch(), 's1', { office: 'presidente' }), { [HOME_2]: 's2' });
    match = editProvince(match, CAPITAL, { force: 'rebels', troops: 2 });
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    expect(provinceHolder(next, HOME_1)).toBe('s1');
    expect(next.provinces[HOME_1]!.troops).toBeGreaterThanOrEqual(3);
  });

  it('restores a resisting seat that retakes the capital to the presidency', () => {
    let restored: ConquestMatch | null = null;
    for (let seed = 1; seed < 40 && !restored; seed++) {
      let match = editSeat(warMatch(seed), 's1', { status: 'resistance', supplies: 100 });
      match = editSeat(match, 's2', { office: 'presidente' });
      match = withHolders(match, { '06': 's1', [HOME_2]: 's2' });
      match = editProvince(match, '06', { force: 'resistance', troops: 30 });
      match = editProvince(match, CAPITAL, { force: 'rebels', troops: 1, unrest: 10 });
      const next = resolveConquestRound(match, {
        s1: [{ type: 'move_troops', from: '06', to: CAPITAL, amount: 29 }],
        s2: [],
      });
      if (battles(next).some((entry) => entry.to === CAPITAL && entry.won)) restored = next;
    }
    expect(restored).not.toBeNull();
    expect(seat(restored!, 's1').career).toMatchObject({ status: 'active', office: 'presidente' });
    expect(seat(restored!, 's2').career.office).toBe('civilian');
    expect(restored!.provinces['06']!.force).toBe('state');
    expect(restored!.log).toContainEqual(expect.objectContaining({ kind: 'restored', seat: 's1' }));
  });

  it('eliminates a resistance seat left without provinces; a leaving seat�s army goes to the AI', () => {
    let match = editSeat(warMatch(), 's1', { status: 'resistance' });
    match = withHolders(match, { [HOME_2]: 's2' });
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    expect(seat(next, 's1').career.status).toBe('eliminated');
    expect(next.log).toContainEqual(expect.objectContaining({ kind: 'eliminated', seat: 's1' }));
    const gone = leaveConquestMatch(next, 's2');
    expect(gone.war?.holders).toEqual({ [HOME_2]: 's2' });
    expect(seat(gone, 's2').bot).toBe(true);
  });

  it('pays each resistance for its own provinces and never for another one’s', () => {
    let match = editSeat(warMatch(), 's1', { status: 'resistance', funds: 10 });
    match = editSeat(match, 's2', { status: 'resistance', funds: 10 });
    match = withHolders(match, { [HOME_1]: 's1', [HOME_2]: 's2' });
    for (const id of [HOME_1, HOME_2]) match = editProvince(match, id, { force: 'resistance' });
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    expect([seat(next, 's1').career.funds, seat(next, 's2').career.funds]).toEqual([14, 14]);
  });

  it('turns a dead resistance seat’s cells into rebels', () => {
    let match = editSeat(warMatch(), 's1', { status: 'resistance' });
    match = editProvince(withHolders(match, { [HOME_1]: 's1' }), HOME_1, { force: 'resistance' });
    match = editSeat(match, 's1', { status: 'dead' });
    const next = resolveConquestRound(match, { s2: [] });
    expect(next.provinces[HOME_1]!.force).toBe('rebels');
    expect(provinceHolder(next, HOME_1)).toBeNull();
  });
});

describe('event cards online', () => {
  it('draws a seeded card for every seat at the end of each round', () => {
    const match = warMatch(9, true);
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    for (const entry of next.seats) expect(entry.event?.cardId).toEqual(expect.any(String));
    expect(resolveConquestRound(match, { s1: [], s2: [] })).toEqual(next);
    expect(warMatch(9).events).toBe(false);
    expect(resolveConquestRound(warMatch(9), { s1: [], s2: [] }).seats[0]!.event).toBeNull();
  });

  it('applies the chosen answer, or the default when none came in, and logs it', () => {
    const donor = { cardId: 'donor', province: HOME_1 };
    let match = editSeat(warMatch(2, true), 's1', { funds: 40 }, { event: donor });
    match = editSeat(match, 's2', { funds: 40 }, { event: donor });
    expect(defaultEventChoice(match, 's1')).toBe(1);
    const next = resolveConquestRound(match, { s1: [], s2: [] }, { s1: 0 });
    const gain = getConquestCard('donor').choices[0].funds!;
    expect(next.log).toContainEqual(expect.objectContaining({ kind: 'event', seat: 's1', choice: 0 }));
    expect(next.log).toContainEqual(expect.objectContaining({ kind: 'event', seat: 's2', choice: 1 }));
    expect(seat(next, 's1').career.funds).toBeGreaterThanOrEqual(40 + gain);
  });

  it('refuses answers without a card or that the seat cannot pay, and checks plans after the answer', () => {
    const protest = { cardId: 'protest', province: HOME_1 };
    const match = editSeat(warMatch(2, true), 's1', { funds: 20 }, { event: protest });
    expect(eventChoiceError(match, 's2', 0)).toBe('no_event');
    expect(eventChoiceError(match, 's1', 0)).toBeNull();
    expect(seatEventView(match, 's1').pendingEvent).toEqual(protest);
    const plan = [{ type: 'hire_security' as const }];
    expect(conquestPlanError(match, 's1', plan, 1)).toBeNull();
    expect(conquestPlanError(match, 's1', plan, 0)?.error).toBe('needs_funds');
    const broke = editSeat(match, 's1', { funds: 0 });
    expect(eventChoiceError(broke, 's1', 0)).toBe('no_event');
  });

  it('topples a president drawing the coup card with the multiplayer rules', () => {
    let toppled: ConquestMatch | null = null;
    for (let seed = 1; seed < 60 && !toppled; seed++) {
      let match = editSeat(warMatch(seed, true), 's1', { office: 'presidente', security: 90, renown: 70 });
      match = editProvince(match, CAPITAL, { unrest: 100, baseUnrest: 100 });
      const next = resolveConquestRound(match, { s1: [], s2: [] });
      if (seat(next, 's1').event?.cardId === 'coup') toppled = next;
    }
    expect(toppled).not.toBeNull();
    expect(seat(toppled!, 's1').career.status).toBe('resistance');
    expect(seat(toppled!, 's1').event).toMatchObject({ province: CAPITAL, outcome: 'uprising' });
  });
});

describe('a coup on a president who holds the capital', () => {
  const toppled = () => {
    const match = editSeat(warMatch(), 's1', { office: 'presidente' });
    return toppleSeat(withHolders(match, { [CAPITAL]: 's1', [HOME_1]: 's1', [HOME_2]: 's2' }), 's1');
  };

  it('takes the capital with it, so that power has to be won back', () => {
    const match = toppled();
    expect(match.provinces[CAPITAL]!.force).toBe('rebels');
    expect(provinceHolder(match, CAPITAL)).toBeNull();
    expect(provinceHolder(match, HOME_1)).toBe('s1');
    expect(seat(settleWar(match), 's1').career).toMatchObject({ status: 'resistance', office: 'civilian' });
  });

  it('puts out whoever has nowhere left to resist from', () => {
    const match = editSeat(warMatch(), 's1', { office: 'presidente' });
    const taken = Object.fromEntries(Object.keys(match.provinces).map((id) => [id, 's2']));
    const ousted = toppleSeat(withHolders(match, taken), 's1');
    expect(seat(ousted, 's1').career.status).toBe('eliminated');
    expect(provinceHolder(ousted, HOME_1)).toBe('s2');
  });

  it('keeps rebels off the ballot', () => {
    const rebel = editSeat(warMatch(), 's1', { office: 'gobernador', status: 'resistance' });
    const voted = holdMatchElections(rebel);
    expect(seat(voted, 's1').career.office).toBe('civilian');
    expect(voted.log.some((entry) => entry.kind === 'reelection' && entry.seat === 's1')).toBe(false);
  });
});

describe('founding a party in the lobby', () => {
  const founded = { name: '  Frente   Sur ', color: PLAYER_PARTY_COLORS[0] };

  it('validates name, charset and colour', () => {
    expect(parseFoundedParty(founded)).toEqual({ name: 'Frente Sur', color: PLAYER_PARTY_COLORS[0] });
    expect(parseFoundedParty({ name: 'Unión Cívica & Co.', color: PLAYER_PARTY_COLORS[1] })).not.toBeNull();
    for (const bad of [
      { name: 'X', color: PLAYER_PARTY_COLORS[0] },
      { name: 'A'.repeat(25), color: PLAYER_PARTY_COLORS[0] },
      { name: '<script>', color: PLAYER_PARTY_COLORS[0] },
      { name: '12345', color: PLAYER_PARTY_COLORS[0] },
      { name: 'Frente Sur', color: '#000000' },
      { name: 42, color: PLAYER_PARTY_COLORS[0] },
      null,
    ])
      expect(parseFoundedParty(bad)).toBeNull();
  });

  it('replaces the slot party: costs funds, starts from a home foothold and pays the solo bonus', () => {
    const match = createConquestMatch(4, { seats: seats([{ founded }]) });
    const founder = seat(match, 's1');
    expect(founder.founded).toEqual({ name: 'Frente Sur', color: PLAYER_PARTY_COLORS[0] });
    expect(founder.career).toMatchObject({ funds: 40 - CONQUEST_COSTS.foundParty, renown: 2, party: 'pj' });
    expect(match.provinces['94']!.support.pj).toBe(0);
    expect(match.provinces[HOME_1]!.support.pj).toBeCloseTo(6, 0);
    expect(customParties(match)).toEqual({ pj: founder.founded });
    const governing = editSeat(match, 's1', { office: 'intendente' });
    expect(turnPoints(seatView(governing, 's1'))).toBe(3);
    expect(turnPoints(seatView(editSeat(governing, 's2', { office: 'intendente' }), 's2'))).toBe(2);
  });

  it('rejects duplicate names or colours and invalid parties', () => {
    const clash = (second: object) => () =>
      createConquestMatch(1, { seats: seats([{ founded }, { founded: second as typeof founded }]) });
    expect(clash({ name: 'frente sur', color: PLAYER_PARTY_COLORS[1] })).toThrow(/names/);
    expect(clash({ name: 'Otro', color: PLAYER_PARTY_COLORS[0] })).toThrow(/colours/);
    expect(clash({ name: '!!', color: PLAYER_PARTY_COLORS[1] })).toThrow(/Invalid/);
  });
});

describe('online civil war', () => {
  const rebelMatch = () => {
    let match = warMatch();
    for (const id of ['10', '22', CAPITAL])
      match = editProvince(match, id, { governor: 'pj', force: 'state' });
    return editSeat(match, 's1', { office: 'diputado' });
  };

  it('parses the order and refuses presidents and parties without provinces', () => {
    expect(parseConquestMatchAction({ type: 'civil_war', province: '22' })).toEqual({ type: 'civil_war' });
    expect(
      conquestPlanError(editSeat(rebelMatch(), 's1', { office: 'presidente' }), 's1', [{ type: 'civil_war' }])
        ?.error,
    ).toBe('top_office');
    let orphan = rebelMatch();
    for (const id of seatStrongholds(orphan, 's1')) orphan = editProvince(orphan, id, { governor: 'ucr' });
    expect(conquestPlanError(orphan, 's1', [{ type: 'civil_war' }])?.error).toBe('no_stronghold');
  });

  it('hands the party provinces to the seat army and turns it into the resistance', () => {
    const match = rebelMatch();
    const strongholds = seatStrongholds(match, 's1');
    expect(strongholds).toEqual(expect.arrayContaining(['10', '22']));
    expect(strongholds).not.toContain(CAPITAL);
    const next = resolveConquestRound(match, { s1: [{ type: 'civil_war' }], s2: [] });
    expect(seat(next, 's1').career.status).toBe('resistance');
    const lost = battles(next).flatMap(({ to, won }) => (won ? [to] : []));
    const held = strongholds.filter((id) => !lost.includes(id));
    for (const id of held) {
      expect(provinceHolder(next, id)).toBe('s1');
      expect(next.provinces[id]!.force).toBe('resistance');
    }
    expect(commandedBy(next, 's1')).toEqual(expect.arrayContaining(held));
    expect(next.log).toContainEqual(expect.objectContaining({ kind: 'civil_war', seat: 's1' }));
  });
});
