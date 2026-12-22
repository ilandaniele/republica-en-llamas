import { clamp } from '../../utils.js';
import {
  CAPITAL,
  COSTS,
  SUPPLIES_PER_BATTLE,
  SUPPLIES_PER_DEVELOPMENT,
  TROOPS_PER_TRAINING,
} from '../constants.js';
import { runCollapse } from '../collapse.js';
import type { ConquestActionError } from '../rules.js';
import { stepRng } from '../support.js';
import type { ConquestForce, ConquestProvince } from '../types.js';
import { defenderModifier, hostileTurn, resolveBattle } from '../war.js';
import { MATCH_GARRISON_BONUS } from './constants.js';
import { MATCH_WAR_ACTION_TYPES } from './types.js';
import type {
  ConquestMatch,
  ConquestMatchAction,
  ConquestMatchLogEntry,
  ConquestMatchWarAction,
  ConquestSeat,
} from './types.js';
import {
  absorbWorld,
  appendLog,
  findSeat,
  isSeatActive,
  isSeatGone,
  seatView,
  updateProvince,
  updateSeat,
} from './seats.js';

type SeatForce = Extract<ConquestForce, 'state' | 'resistance'>;

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];

export function isWarAction(action: ConquestMatchAction): action is ConquestMatchWarAction {
  return (MATCH_WAR_ACTION_TYPES as readonly string[]).includes(action.type);
}

/** The force a seat's army fights as: the state while free, the resistance after a coup. */
export function seatForce(seat: ConquestSeat): SeatForce | null {
  if (!isSeatActive(seat)) return null;
  return seat.career.status === 'resistance' ? 'resistance' : 'state';
}

export function provinceHolder(match: ConquestMatch, id: string): string | null {
  return match.war?.holders[id] ?? null;
}

/**
 * Provinces whose troops a seat moves: its own army, plus, as in the solo game, the unheld state
 * provinces it leads as president, or its home as governor.
 */
export function commandedBy(match: ConquestMatch, seatId: string): string[] {
  const seat = findSeat(match, seatId);
  if (!match.war || !seat || !seatForce(seat)) return [];
  const { office, home, status } = seat.career;
  const leadsState = (province: ConquestProvince) =>
    status === 'active' &&
    province.force === 'state' &&
    (office === 'presidente' || (office === 'gobernador' && province.id === home));
  return Object.values(match.provinces)
    .filter((province) => {
      const holder = provinceHolder(match, province.id);
      return holder ? holder === seatId : leadsState(province);
    })
    .map((province) => province.id)
    .sort();
}

/** Provinces a seat's army took beyond its home: each pays MATCH_HOLD_POINTS on election day. */
export function conqueredProvinces(match: ConquestMatch, seatId: string): number {
  const home = findSeat(match, seatId)?.career.home;
  return Object.entries(match.war?.holders ?? {}).filter(([id, holder]) => holder === seatId && id !== home)
    .length;
}

/** Troops each seat's army holds, for the scoreboard. */
export function armyTroops(match: ConquestMatch, seatId: string): number {
  return Object.entries(match.war?.holders ?? {})
    .filter(([, holder]) => holder === seatId)
    .reduce((sum, [id]) => sum + match.provinces[id]!.troops, 0);
}

function withHolders(match: ConquestMatch, update: (holders: Record<string, string>) => void): ConquestMatch {
  if (!match.war) return match;
  const holders = { ...match.war.holders };
  update(holders);
  return { ...match, war: { holders } };
}

/** Unheld state provinces the seat's party governs outside the capital: they rise with it in a civil war. */
export function seatStrongholds(match: ConquestMatch, seatId: string): string[] {
  const party = findSeat(match, seatId)?.career.party;
  return Object.values(match.provinces)
    .filter(
      (p) => p.governor === party && p.id !== CAPITAL && p.force === 'state' && !provinceHolder(match, p.id),
    )
    .map((p) => p.id)
    .sort();
}

function seatCivilWarError(match: ConquestMatch, seatId: string): ConquestActionError | null {
  const { status, office } = findSeat(match, seatId)!.career;
  if (status !== 'active') return 'not_active';
  if (office === 'presidente') return 'top_office';
  return seatStrongholds(match, seatId).length ? null : 'no_stronghold';
}

/** The seat's party splits the country: its provinces join the seat's army, which marches on the capital. */
function declareSeatCivilWar(match: ConquestMatch, seatId: string): ConquestMatch {
  const strongholds = seatStrongholds(match, seatId);
  const holders = match.war!.holders;
  const army = [...strongholds, ...Object.keys(holders).filter((id) => holders[id] === seatId)];
  let next = army.reduce(
    (current, id) =>
      updateProvince(current, id, (p) => ({ force: 'resistance', troops: Math.max(3, p.troops) })),
    match,
  );
  next = withHolders(next, (h) => strongholds.forEach((id) => void (h[id] = seatId)));
  next = updateSeat(next, seatId, (seat) => ({
    career: { ...seat.career, status: 'resistance', candidacy: null },
  }));
  return appendLog(next, { turn: match.turn, kind: 'civil_war', seat: seatId });
}

/** Why a seat cannot give this war order now, using the solo error codes. */
export function seatWarError(
  match: ConquestMatch,
  seatId: string,
  action: ConquestMatchWarAction,
): ConquestActionError | null {
  if (!match.war) return 'war_disabled';
  const seat = findSeat(match, seatId)!;
  const commanded = commandedBy(match, seatId);
  const needFunds = (cost: number) => (seat.career.funds < cost ? 'needs_funds' : null);
  switch (action.type) {
    case 'train_troops':
      return commanded.includes(action.province) ? needFunds(COSTS.train) : 'not_commanded';
    case 'develop_supplies':
      return commanded.length ? needFunds(COSTS.supplies) : 'not_commanded';
    case 'civil_war':
      return seatCivilWarError(match, seatId);
    case 'move_troops': {
      if (!commanded.includes(action.from)) return 'not_commanded';
      const origin = match.provinces[action.from]!;
      if (!origin.adjacent.includes(action.to)) return 'not_adjacent';
      return Number.isInteger(action.amount) && action.amount >= 1 && action.amount <= origin.troops - 1
        ? null
        : 'bad_amount';
    }
  }
}

/**
 * Friendly ground: the seat's own provinces, plus the unheld state provinces it leads in office.
 * Any other unheld province is a local garrison that a seat's army can fight and claim.
 */
export function isFriendly(match: ConquestMatch, seatId: string, force: SeatForce, id: string): boolean {
  const holder = provinceHolder(match, id);
  if (holder) return holder === seatId;
  return (
    force === 'state' && match.provinces[id]!.force === 'state' && commandedBy(match, seatId).includes(id)
  );
}

/** Unheld state provinces defend their own ground: a local garrison fights harder than an army. */
function garrisonBonus(match: ConquestMatch, id: string): number {
  return !provinceHolder(match, id) && match.provinces[id]!.force === 'state' ? MATCH_GARRISON_BONUS : 0;
}

/**
 * Moves a seat's troops to a neighbour; a hostile or rival-held destination means a solo d10 battle.
 * While a plan is only being checked (`simulate`), battles are not rolled: the troops just leave,
 * so later checks never depend on, or reveal, the dice.
 */
function advanceSeatTroops(
  match: ConquestMatch,
  seatId: string,
  action: Extract<ConquestMatchWarAction, { type: 'move_troops' }>,
  simulate: boolean,
): ConquestMatch {
  const { from, to, amount } = action;
  const seat = findSeat(match, seatId)!;
  const force = seatForce(seat)!;
  const leave = updateProvince(match, from, (p) => ({ troops: p.troops - amount }));
  if (isFriendly(match, seatId, force, to))
    return updateProvince(leave, to, (p) => ({ troops: p.troops + amount }));
  if (simulate) return leave;
  const target = match.provinces[to]!;
  const defenderSeat = provinceHolder(match, to);
  const [rng, rolled] = stepRng(match);
  const supplyBonus = Math.floor(seat.career.supplies / 25);
  const result = resolveBattle(
    rng,
    { troops: amount, modifier: supplyBonus + (amount > target.troops * 2 ? 1 : 0) },
    { troops: target.troops, modifier: defenderModifier(target) + garrisonBonus(match, to) },
  );
  let next = updateProvince(rolled, from, (p) => ({
    troops: p.troops - amount + (result.attackerWon ? 0 : result.attackerLeft),
  }));
  next = updateProvince(next, to, () =>
    result.attackerWon ? { force, troops: result.attackerLeft } : { troops: result.defenderLeft },
  );
  if (result.attackerWon) next = withHolders(next, (holders) => void (holders[to] = seatId));
  next = updateSeat(next, seatId, (s) => ({
    career: { ...s.career, supplies: Math.max(0, s.career.supplies - SUPPLIES_PER_BATTLE) },
  }));
  return appendLog(next, {
    turn: match.turn,
    kind: 'battle',
    from,
    to,
    attacker: { force, seat: seatId },
    defender: { force: target.force, seat: defenderSeat },
    won: result.attackerWon,
  });
}

/** Applies a war order already checked with seatWarError. */
export function applySeatWarAction(
  match: ConquestMatch,
  seatId: string,
  action: ConquestMatchWarAction,
  simulate = false,
): ConquestMatch {
  const pay = (next: ConquestMatch, cost: number, update: { supplies?: number } = {}) =>
    updateSeat(next, seatId, (seat) => ({
      career: { ...seat.career, funds: seat.career.funds - cost, ...update },
    }));
  switch (action.type) {
    case 'train_troops':
      return pay(
        updateProvince(match, action.province, (p) => ({ troops: p.troops + TROOPS_PER_TRAINING })),
        COSTS.train,
      );
    case 'develop_supplies': {
      const calmed = commandedBy(match, seatId).reduce(
        (next, id) => updateProvince(next, id, (p) => ({ unrest: clamp(p.unrest - 5, 0, 100) })),
        match,
      );
      const supplies = clamp(findSeat(match, seatId)!.career.supplies + SUPPLIES_PER_DEVELOPMENT, 0, 100);
      return pay(calmed, COSTS.supplies, { supplies });
    }
    case 'move_troops':
      return settleWar(advanceSeatTroops(match, seatId, action, simulate));
    case 'civil_war':
      return declareSeatCivilWar(match, seatId);
  }
}

/** Rebel and foreign provinces recruit and strike, one at a time, with the solo AI. */
export function runMatchHostiles(match: ConquestMatch): ConquestMatch {
  if (!match.war) return match;
  const hostileIds = Object.values(match.provinces)
    .filter((p) => HOSTILE.includes(p.force))
    .map((p) => p.id)
    .sort();
  return hostileIds.reduce((next, id) => {
    const before = next.provinces;
    const view = { ...seatView(next, next.seats[0]!.id), log: [] };
    const after = hostileTurn(view, id);
    const battles: ConquestMatchLogEntry[] = after.log.flatMap((entry) =>
      entry.kind === 'battle'
        ? [
            {
              turn: next.turn,
              kind: 'battle' as const,
              from: entry.from,
              to: entry.to,
              attacker: { force: entry.attacker, seat: null },
              defender: { force: before[entry.to]!.force, seat: provinceHolder(next, entry.to) },
              won: entry.won,
            },
          ]
        : [],
    );
    return dropLostHolders(appendLog(absorbWorld(next, after), ...battles));
  }, match);
}

/** A province taken by rebels or a foreign force no longer belongs to any seat. */
export function dropLostHolders(match: ConquestMatch): ConquestMatch {
  return withHolders(match, (holders) => {
    for (const id of Object.keys(holders))
      if (HOSTILE.includes(match.provinces[id]!.force)) delete holders[id];
  });
}

function pickBase(match: ConquestMatch, seat: ConquestSeat): string {
  const candidates = [seat.career.home, '06', ...Object.keys(match.provinces).sort()];
  return (
    candidates.find(
      (id) => id !== CAPITAL && match.provinces[id]!.force !== 'foreign' && !provinceHolder(match, id),
    ) ?? seat.career.home
  );
}

/**
 * A coup topples a seat: like the solo uprising, the unheld state apparatus joins the new regime
 * (rebels) and the seat resists from its army's provinces, or from a fresh base.
 */
export function toppleSeat(match: ConquestMatch, seatId: string): ConquestMatch {
  const holders = match.war?.holders ?? {};
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => {
      if (holders[id] === seatId) return [id, { ...p, force: 'resistance' as const }];
      return [id, !holders[id] && p.force === 'state' ? { ...p, force: 'rebels' as const } : p];
    }),
  );
  let next: ConquestMatch = { ...match, provinces };
  if (!Object.values(holders).includes(seatId)) {
    const base = pickBase(next, findSeat(next, seatId)!);
    next = updateProvince(next, base, (p) => ({ force: 'resistance', troops: Math.max(3, p.troops) }));
    next = withHolders(next, (h) => void (h[base] = seatId));
  }
  next = updateSeat(next, seatId, (seat) => ({
    career: { ...seat.career, status: 'resistance', office: 'civilian', candidacy: null },
  }));
  return appendLog(next, { turn: match.turn, kind: 'uprising', seat: seatId });
}

/** A sitting president whose capital falls to rebels or a foreign force loses power. */
export function toppleLostCapitals(match: ConquestMatch): ConquestMatch {
  if (!match.war || !HOSTILE.includes(match.provinces[CAPITAL]!.force)) return match;
  const president = match.seats.find(
    (seat) => isSeatActive(seat) && seat.career.status === 'active' && seat.career.office === 'presidente',
  );
  return president ? toppleSeat(match, president.id) : match;
}

/** Retaking the capital restores a resisting seat to the presidency, as in the solo game. */
function restore(match: ConquestMatch, seatId: string): ConquestMatch {
  const holders = match.war!.holders;
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => [
      id,
      holders[id] === seatId || p.force === 'rebels' ? { ...p, force: 'state' as const } : p,
    ]),
  );
  const seats = match.seats.map((seat) => {
    if (seat.id === seatId)
      return {
        ...seat,
        career: { ...seat.career, status: 'active' as const, office: 'presidente' as const },
      };
    return seat.career.office === 'presidente'
      ? { ...seat, career: { ...seat.career, office: 'civilian' as const, candidacy: null } }
      : seat;
  });
  return appendLog({ ...match, provinces, seats }, { turn: match.turn, kind: 'restored', seat: seatId });
}

function eliminate(match: ConquestMatch, seatId: string): ConquestMatch {
  const next = updateSeat(match, seatId, (seat) => ({ career: { ...seat.career, status: 'eliminated' } }));
  return appendLog(next, { turn: match.turn, kind: 'eliminated', seat: seatId });
}

/** Seats out of the race leave their armies behind: resistance cells turn rebel, state troops stay. */
function releaseFallen(match: ConquestMatch): ConquestMatch {
  const fallen = new Set(match.seats.filter((seat) => !isSeatActive(seat)).map((seat) => seat.id));
  const holders = match.war!.holders;
  const released = Object.keys(holders).filter((id) => fallen.has(holders[id]!));
  if (!released.length) return match;
  const next = released.reduce(
    (current, id) =>
      updateProvince(current, id, (p) => (p.force === 'resistance' ? { force: 'rebels' } : {})),
    match,
  );
  return withHolders(next, (h) => released.forEach((id) => delete h[id]));
}

/** Resistance wins (capital retaken) and losses (no province left), and armies of fallen seats. */
export function settleWar(match: ConquestMatch): ConquestMatch {
  if (!match.war) return match;
  let next = releaseFallen(match);
  for (const seat of next.seats) {
    if (isSeatGone(seat) || seat.career.status !== 'resistance') continue;
    if (provinceHolder(next, CAPITAL) === seat.id) next = restore(next, seat.id);
    else if (!commandedBy(next, seat.id).length) next = releaseFallen(eliminate(next, seat.id));
  }
  return next;
}

/** Provinces from closest to a seat's heart to farthest: its neighbours, then the rest, by party support. */
function fallbackBases(match: ConquestMatch, { career: { home, party } }: ConquestSeat): string[] {
  const { adjacent } = match.provinces[home]!;
  return Object.values(match.provinces)
    .sort(
      (a, b) =>
        Number(adjacent.includes(b.id)) - Number(adjacent.includes(a.id)) ||
        b.support[party] - a.support[party] ||
        a.id.localeCompare(b.id),
    )
    .map((province) => province.id);
}

/**
 * Every seat in the race raises its home garrison as its own army. Where players share a home, the
 * best-supported party keeps it and the others raise theirs in the closest free province.
 */
export function startingArmies(match: ConquestMatch): ConquestMatch {
  const homeSupport = ({ career }: ConquestSeat) => match.provinces[career.home]!.support[career.party];
  const seats = match.seats.filter(isSeatActive).sort((a, b) => homeSupport(b) - homeSupport(a));
  const holders: Record<string, string> = {};
  for (const { id, career } of seats) holders[career.home] ??= id;
  for (const seat of seats.filter(({ id, career }) => holders[career.home] !== id)) {
    const base = fallbackBases(match, seat).find((id) => !holders[id]);
    if (base) holders[base] = seat.id;
  }
  return { ...match, war: { holders } };
}

/** A crisis that lasts turns a calm match into a war one, with the solo countdown and warnings. */
export function runMatchCollapse(match: ConquestMatch): ConquestMatch {
  if (match.war || !match.warOnCrisis) return match;
  const { crisisTurns: _elapsed, ...calm } = match;
  const after = runCollapse({ ...seatView(match, match.seats[0]!.id), log: [] });
  if (after.warMode) return appendLog(startingArmies(calm), { turn: match.turn, kind: 'war_outbreak' });
  const warnings = after.log.flatMap((entry) => (entry.kind === 'crisis' ? [entry] : []));
  return appendLog({ ...calm, ...(after.crisisTurns && { crisisTurns: after.crisisTurns }) }, ...warnings);
}
