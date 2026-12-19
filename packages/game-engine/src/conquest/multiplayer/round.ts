import { ASSASSINATION_CHANCE, ASSASSINATION_THRESHOLD } from '../constants.js';
import { isElectionTurn } from '../elections.js';
import { stepRng } from '../support.js';
import { drift, payOffice, wearOffice } from '../turn.js';
import { MATCH_ACTIONS_PER_ROUND, MATCH_AFK_ROUNDS, MATCH_ATTACK_CHANCE } from './constants.js';
import { holdMatchElections } from './elections.js';
import { applySeatAction } from './plan.js';
import { absorbView, absorbWorld, appendLog, findSeat, isSeatActive, seatView } from './seats.js';
import { drawRoundEvents, resolveRoundEvents } from './events.js';
import type {
  ConquestEventChoices,
  ConquestMatch,
  ConquestMatchLogEntry,
  ConquestPlans,
  ConquestSeat,
} from './types.js';
import { runMatchHostiles, settleWar, toppleLostCapitals } from './war.js';

/** Seats the round waits for: active and not away for MATCH_AFK_ROUNDS rounds in a row. */
export function isSeatAwaited(seat: ConquestSeat): boolean {
  return isSeatActive(seat) && seat.idleRounds < MATCH_AFK_ROUNDS;
}

export function isRoundReady(match: ConquestMatch, submitted: readonly string[]): boolean {
  return !match.isOver && match.seats.filter(isSeatAwaited).every((seat) => submitted.includes(seat.id));
}

function seededOrder(match: ConquestMatch): [string[], ConquestMatch] {
  const [rng, next] = stepRng(match);
  const order = match.seats.map((seat) => seat.id);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return [order, next];
}

/** Plans run one action slot at a time, seats in a seeded order, so nobody always moves first. */
function playPlans(match: ConquestMatch, plans: ConquestPlans): ConquestMatch {
  const [order, start] = seededOrder(match);
  let next = start;
  for (let slot = 0; slot < MATCH_ACTIONS_PER_ROUND; slot++) {
    for (const seatId of order) {
      const action = plans[seatId]?.[slot];
      if (!action || !isSeatActive(findSeat(next, seatId)!)) continue;
      const [after, error] = applySeatAction(next, seatId, action, slot);
      next = error
        ? appendLog(after, { turn: match.turn, kind: 'skipped', seat: seatId, action: action.type, error })
        : after;
    }
  }
  return next;
}

function trackIdle(match: ConquestMatch, plans: ConquestPlans): ConquestMatch {
  const seats = match.seats.map((seat) => ({
    ...seat,
    idleRounds: Object.hasOwn(plans, seat.id) ? 0 : seat.idleRounds + 1,
  }));
  return { ...match, seats };
}

function payAndWear(match: ConquestMatch): ConquestMatch {
  return match.seats.reduce(
    (next, seat) =>
      seat.left ? next : absorbView(next, seat.id, wearOffice(payOffice(seatView(next, seat.id)))),
    match,
  );
}

function driftWorld(match: ConquestMatch): ConquestMatch {
  return absorbWorld(match, drift(seatView(match, match.seats[0]!.id)));
}

/** Office holders with weak security risk an attack each round. */
function attackExposed(match: ConquestMatch): ConquestMatch {
  const [rng, next] = stepRng(match);
  const entries: ConquestMatchLogEntry[] = [];
  const seats = next.seats.map((seat) => {
    const exposed =
      isSeatActive(seat) &&
      seat.career.status === 'active' &&
      seat.career.office !== 'civilian' &&
      seat.career.security < ASSASSINATION_THRESHOLD;
    if (!exposed || rng() >= MATCH_ATTACK_CHANCE * ASSASSINATION_CHANCE) return seat;
    entries.push({ turn: match.turn, kind: 'assassinated', seat: seat.id });
    return { ...seat, career: { ...seat.career, status: 'dead' as const } };
  });
  return appendLog({ ...next, seats }, ...entries);
}

export function finishMatchIfDone(match: ConquestMatch): ConquestMatch {
  if (match.isOver || (match.turn <= match.turnLimit && match.seats.some(isSeatActive))) return match;
  const best = Math.max(...match.seats.map((seat) => seat.score));
  const winners = best > 0 ? match.seats.filter((seat) => seat.score === best).map((seat) => seat.id) : [];
  return { ...match, turn: Math.min(match.turn, match.turnLimit), isOver: true, winners };
}

/**
 * Closes a round: event answers (missing ones take the default), submitted plans in seeded order
 * (missing plans pass), office pay and wear, provincial drift, rebel and foreign forces and coups
 * in war rooms, elections every few turns, attacks, the final count at the turn limit, and the
 * next round's event cards.
 */
export function resolveConquestRound(
  match: ConquestMatch,
  plans: ConquestPlans,
  choices: ConquestEventChoices = {},
): ConquestMatch {
  if (match.isOver) return match;
  let next = playPlans(resolveRoundEvents(match, choices), plans);
  next = driftWorld(payAndWear(trackIdle(next, plans)));
  next = { ...settleWar(toppleLostCapitals(runMatchHostiles(next))), turn: next.turn + 1 };
  if (isElectionTurn(next)) next = holdMatchElections(next);
  return drawRoundEvents(finishMatchIfDone(settleWar(attackExposed(next))));
}

/** A seat leaves for good: it vacates office, keeps its points and never blocks a round again. */
export function leaveConquestMatch(match: ConquestMatch, seatId: string): ConquestMatch {
  const seat = findSeat(match, seatId);
  if (!seat || seat.left || match.isOver) return match;
  const seats = match.seats.map((entry) =>
    entry.id === seatId
      ? { ...entry, left: true, career: { ...entry.career, office: 'civilian' as const, candidacy: null } }
      : entry,
  );
  const left = appendLog({ ...match, seats }, { turn: match.turn, kind: 'left', seat: seatId });
  return finishMatchIfDone(settleWar(left));
}
