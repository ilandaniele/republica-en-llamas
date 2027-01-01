import { byText } from '../../utils.js';
import { CAPITAL, SUPPLIES_PER_BATTLE } from '../constants.js';
import { runCollapse } from '../collapse.js';
import { defaultMarch, isFriendlyGround } from '../command.js';
import { combatModifier, detach, enlistRebels, joinForces, keepStrongest } from '../forces.js';
import { seizePower } from '../revolution.js';
import { stepRng } from '../support.js';
import type { ConquestForce } from '../types.js';
import { commandedProvinces, defenderModifier, hostileTurn, resolveBattle, risingGarrison } from '../war.js';
import { MATCH_CAPITAL_BONUS, MATCH_GARRISON_BONUS } from './constants.js';
import {
  appendLog,
  findSeat,
  isSeatActive,
  isSeatGone,
  presidentSeat,
  updateProvince,
  updateSeat,
} from './seats.js';
import type { ConquestMatch, ConquestMatchAction, ConquestMatchLogEntry, ConquestSeat } from './types.js';
import { absorbWorld, bystanderView, playSeat, seatView } from './view.js';

type SeatForce = Extract<ConquestForce, 'state' | 'resistance'>;

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];

/** The force a seat's army fights as: the state while free, the resistance after a coup. */
export function seatForce(seat: ConquestSeat): SeatForce | null {
  if (!isSeatActive(seat)) return null;
  return seat.career.status === 'resistance' ? 'resistance' : 'state';
}

export function provinceHolder(match: ConquestMatch, id: string): string | null {
  return match.war?.holders[id] ?? null;
}

/**
 * Provinces with troops a seat moves in a war: its own army, plus the unheld ones the solo chain of
 * command puts under its office or rank.
 */
export function commandedBy(match: ConquestMatch, seatId: string): string[] {
  const seat = findSeat(match, seatId);
  if (!match.war || !seat || !seatForce(seat)) return [];
  return commandedProvinces(seatView(match, seatId)).sort();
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

export function withHolders(
  match: ConquestMatch,
  update: (holders: Record<string, string>) => void,
): ConquestMatch {
  if (!match.war) return match;
  const holders = { ...match.war.holders };
  update(holders);
  return { ...match, war: { holders } };
}

/**
 * Friendly ground: the seat's own provinces, plus the unheld state provinces it leads in office.
 * Any other unheld province is a local garrison that a seat's army can fight and claim.
 */
export function isFriendly(match: ConquestMatch, seatId: string, id: string): boolean {
  const holder = provinceHolder(match, id);
  if (holder) return holder === seatId;
  return match.provinces[id]!.force === 'state' && commandedBy(match, seatId).includes(id);
}

const isUnheldState = (match: ConquestMatch, id: string) =>
  !provinceHolder(match, id) && match.provinces[id]!.force === 'state';

/**
 * Local garrisons defend their ground harder than an army, except against the resistance, which has
 * neighbours on its side; the loyal troops of the capital make their stand against it instead.
 */
function garrisonBonus(match: ConquestMatch, id: string, attacker: ConquestForce): number {
  if (!isUnheldState(match, id)) return 0;
  if (attacker !== 'resistance') return MATCH_GARRISON_BONUS;
  return id === CAPITAL ? MATCH_CAPITAL_BONUS : 0;
}

/**
 * Moves a seat's troops to a neighbour; a hostile or rival-held destination means a solo d10 battle.
 * While a plan is only being checked (`simulate`), battles are not rolled: the troops just leave,
 * so later checks never depend on, or reveal, the dice.
 */
export function marchSeatTroops(
  match: ConquestMatch,
  seatId: string,
  action: Extract<ConquestMatchAction, { type: 'move_troops' }>,
  simulate: boolean,
): ConquestMatch {
  const { from, to, amount } = action;
  const seat = findSeat(match, seatId)!;
  const force = seatForce(seat)!;
  const view = seatView(match, seatId);
  const unit = action.unit ?? defaultMarch(view, from);
  const [column, staying] = detach(match.provinces[from]!, amount, unit);
  const leave = updateProvince(match, from, () => staying);
  if (isFriendlyGround(view, from, to)) return updateProvince(leave, to, (p) => joinForces(p, column));
  if (simulate) return leave;
  const target = match.provinces[to]!;
  const defenderSeat = provinceHolder(match, to);
  const [rng, rolled] = stepRng(match);
  const supplyBonus = Math.floor(seat.career.supplies / 25);
  const outnumbers = amount > target.troops * 2 ? 1 : 0;
  const result = resolveBattle(
    rng,
    { troops: amount, modifier: supplyBonus + outnumbers + combatModifier(column, to) },
    { troops: target.troops, modifier: defenderModifier(target) + garrisonBonus(match, to, force) },
  );
  const survivors = keepStrongest(column, result.attackerLeft);
  let next = updateProvince(rolled, from, () =>
    result.attackerWon ? staying : joinForces(staying, survivors),
  );
  next = updateProvince(next, to, () =>
    result.attackerWon ? { force, ...survivors } : keepStrongest(target, result.defenderLeft),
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

/**
 * While a seat is up in arms and no player leads the country, the provinces nobody holds fight for the
 * government, as the loyal army does in a solo civil war.
 */
function isLoyalistWar(match: ConquestMatch): boolean {
  const risen = match.seats.some((seat) => isSeatActive(seat) && seat.career.status === 'resistance');
  return risen && !presidentSeat(match);
}

/** Rebel, foreign and loyalist provinces recruit and strike, one at a time, with the solo AI. */
export function runMatchHostiles(match: ConquestMatch): ConquestMatch {
  if (!match.war) return match;
  const loyalists = isLoyalistWar(match);
  const hostileIds = Object.values(match.provinces)
    .filter((p) => HOSTILE.includes(p.force) || (loyalists && isUnheldState(match, p.id)))
    .map((p) => p.id)
    .sort();
  return hostileIds.reduce((next, id) => {
    if (provinceHolder(next, id)) return next;
    const before = next.provinces;
    const nobody = bystanderView(next);
    const status = loyalists ? ('resistance' as const) : nobody.player.status;
    const view = { ...nobody, player: { ...nobody.player, status }, log: [] };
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

/** A province taken by another force no longer belongs to the seat that held it. */
export function dropLostHolders(match: ConquestMatch): ConquestMatch {
  return withHolders(match, (holders) => {
    for (const [id, seatId] of Object.entries(holders)) {
      const force = seatForce(findSeat(match, seatId)!);
      if (force && match.provinces[id]!.force !== force) delete holders[id];
    }
  });
}

/** Where a toppled seat can still raise an army: never in a province of somebody else. */
function pickBase(match: ConquestMatch, seat: ConquestSeat): string | undefined {
  const candidates = [seat.career.home, '06', ...Object.keys(match.provinces).sort()];
  return candidates.find(
    (id) => id !== CAPITAL && match.provinces[id]!.force !== 'foreign' && !provinceHolder(match, id),
  );
}

/** The regime that topples a president keeps the capital, whoever's army was in it. */
function loseCapital(match: ConquestMatch): ConquestMatch {
  const isHostile = HOSTILE.includes(match.provinces[CAPITAL]!.force);
  const next = isHostile ? match : updateProvince(match, CAPITAL, () => ({ force: 'rebels' }));
  return withHolders(next, (holders) => void delete holders[CAPITAL]);
}

/**
 * A coup topples a seat: like the solo uprising, the unheld state apparatus joins the new regime
 * (rebels) and the seat resists from its army's provinces, or from a fresh base; with nowhere left
 * to go it is out.
 */
export function toppleSeat(before: ConquestMatch, seatId: string): ConquestMatch {
  const match = loseCapital(before);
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
    if (!base) return eliminate(next, seatId);
    next = updateProvince(next, base, (p) => ({ force: 'resistance', ...risingGarrison(p) }));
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
  const president = presidentSeat(match);
  return president ? toppleSeat(match, president.id) : match;
}

/**
 * A resisting seat that takes the capital governs the country, on the solo terms: points, a wounded
 * economy and a whole term before elections.
 */
function restore(match: ConquestMatch, seatId: string): ConquestMatch {
  const holders = match.war!.holders;
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => [
      id,
      holders[id] === seatId || p.force === 'rebels'
        ? { ...p, force: 'state' as const, ...enlistRebels(p) }
        : p,
    ]),
  );
  const seats = match.seats.map((seat) =>
    seat.career.office === 'presidente'
      ? { ...seat, career: { ...seat.career, office: 'civilian' as const, candidacy: null } }
      : seat,
  );
  const { ai, score } = findSeat(match, seatId)!;
  const seized = playSeat({ ...match, provinces, seats }, seatId, seizePower);
  const scored = ai ? updateSeat(seized, seatId, () => ({ score })) : seized;
  return appendLog(
    { ...scored, electionsFrom: match.turn + match.electionEvery },
    { turn: match.turn, kind: 'restored', seat: seatId },
  );
}

export function eliminate(match: ConquestMatch, seatId: string): ConquestMatch {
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
    else if (!Object.values(next.war!.holders).includes(seat.id))
      next = releaseFallen(eliminate(next, seat.id));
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
        byText(a.id, b.id),
    )
    .map((province) => province.id);
}

/**
 * Every seat in the race raises its home garrison as its own army, except those already `risen` with
 * theirs. Where players share a home, the best-supported party keeps it and the others raise theirs in
 * the closest free province.
 */
export function startingArmies(
  match: ConquestMatch,
  risen: Readonly<Record<string, string>> = {},
): ConquestMatch {
  const homeSupport = ({ career }: ConquestSeat) => match.provinces[career.home]!.support[career.party];
  const armed = new Set(Object.values(risen));
  const seats = match.seats
    .filter((seat) => isSeatActive(seat) && !armed.has(seat.id))
    .sort((a, b) => homeSupport(b) - homeSupport(a));
  const holders: Record<string, string> = { ...risen };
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
  const after = runCollapse({ ...bystanderView(match), log: [] });
  if (after.warMode) return appendLog(startingArmies(calm), { turn: match.turn, kind: 'war_outbreak' });
  const warnings = after.log.flatMap((entry) => (entry.kind === 'crisis' ? [entry] : []));
  return appendLog({ ...calm, ...(after.crisisTurns && { crisisTurns: after.crisisTurns }) }, ...warnings);
}
