import { ASSASSINATION_CHANCE, ASSASSINATION_THRESHOLD } from '../constants.js';
import { driftEconomy } from '../economy.js';
import { isElectionTurn } from '../elections.js';
import { stepRng } from '../support.js';
import { drift, payOffice, wearOffice } from '../turn.js';
import { planSeatAi } from './ai.js';
import { withBotTurns } from './bots.js';
import {
  MATCH_ACTIONS_PER_ROUND,
  MATCH_AFK_ROUNDS,
  MATCH_ATTACK_CHANCE,
  MATCH_HOLD_POINTS,
} from './constants.js';
import { holdMatchElections } from './elections.js';
import { applySeatAction } from './plan.js';
import { resolveRoundPresidencies, runRoundNationalTurns, syncRoundPresidencies } from './presidency.js';
import {
  absorbView,
  appendLog,
  findSeat,
  isSeatActive,
  isSeatGone,
  isSeatPlayed,
  seatView,
  updateSeat,
} from './seats.js';
import { drawRoundEvents, resolveRoundEvents } from './events.js';
import type {
  ConquestEventChoices,
  ConquestMatch,
  ConquestMatchLogEntry,
  ConquestPlans,
  ConquestPresidentialDecisions,
  ConquestSeat,
} from './types.js';
import {
  conqueredProvinces,
  runMatchCollapse,
  runMatchHostiles,
  settleWar,
  toppleLostCapitals,
} from './war.js';

/** Seats the round waits for: played by a person who has not been away MATCH_AFK_ROUNDS rounds in a row. */
export function isSeatAwaited(seat: ConquestSeat): boolean {
  return isSeatPlayed(seat) && !seat.ai && seat.idleRounds < MATCH_AFK_ROUNDS;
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

const submittedBy = (plans: ConquestPlans, seat: ConquestSeat) =>
  (!seat.left || !!seat.bot) && Object.hasOwn(plans, seat.id);

/** What each seat plays this round: its player's or bot's plan, or the caretaker AI's for seats it runs. */
function roundPlans(match: ConquestMatch, plans: ConquestPlans): ConquestPlans {
  return Object.fromEntries(
    match.seats.flatMap((seat) => {
      if (submittedBy(plans, seat)) return [[seat.id, plans[seat.id]!]];
      return seat.ai && isSeatActive(seat) ? [[seat.id, planSeatAi(match, seat.id)]] : [];
    }),
  );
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

/**
 * Counts missed rounds. A seat away MATCH_AFK_ROUNDS in a row is handed to the caretaker AI;
 * its player takes it back by submitting a plan again.
 */
function trackIdle(match: ConquestMatch, plans: ConquestPlans): ConquestMatch {
  const entries: ConquestMatchLogEntry[] = [];
  const seats = match.seats.map((seat) => {
    if (submittedBy(plans, seat)) {
      if (seat.ai) entries.push({ turn: match.turn, kind: 'ai_return', seat: seat.id });
      return { ...seat, idleRounds: 0, ai: false };
    }
    const idleRounds = seat.idleRounds + 1;
    if (seat.ai || !isSeatActive(seat) || idleRounds < MATCH_AFK_ROUNDS) return { ...seat, idleRounds };
    entries.push({ turn: match.turn, kind: 'ai_takeover', seat: seat.id });
    return { ...seat, idleRounds, ai: true };
  });
  return appendLog({ ...match, seats }, ...entries);
}

/** Office pay and wear; seats run by the AI keep their points frozen. */
function payAndWear(match: ConquestMatch): ConquestMatch {
  return match.seats.reduce((next, seat) => {
    if (isSeatGone(seat)) return next;
    const paid = absorbView(next, seat.id, wearOffice(payOffice(seatView(next, seat.id))));
    return seat.ai ? updateSeat(paid, seat.id, () => ({ score: seat.score })) : paid;
  }, match);
}

/** War rooms count territory on election day: points for each province an army took. */
function scoreHoldings(match: ConquestMatch): ConquestMatch {
  if (!match.war) return match;
  return match.seats.reduce(
    (next, seat) =>
      seat.ai || !isSeatActive(seat)
        ? next
        : updateSeat(next, seat.id, (current) => ({
            score: current.score + conqueredProvinces(next, seat.id) * MATCH_HOLD_POINTS,
          })),
    match,
  );
}

/**
 * Provinces and the shared economy drift once for everyone, seen from the president's seat when there
 * is one: prices follow the government that runs the country.
 */
function driftWorld(match: ConquestMatch): ConquestMatch {
  const seat = match.seats.find(({ presidency }) => presidency) ?? match.seats[0]!;
  const after = driftEconomy(drift({ ...seatView(match, seat.id), log: [] }));
  const shocks = after.log.flatMap((entry) => (entry.kind === 'economy' ? [entry] : []));
  return appendLog(absorbView(match, seat.id, after), ...shocks);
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
  if (match.isOver || (match.turn <= match.turnLimit && match.seats.some(isSeatPlayed))) return match;
  const best = Math.max(...match.seats.map((seat) => seat.score));
  const winners = best > 0 ? match.seats.filter((seat) => seat.score === best).map((seat) => seat.id) : [];
  return { ...match, turn: Math.min(match.turn, match.turnLimit), isOver: true, winners };
}

/**
 * Closes a round: bots submit theirs, then event and presidential answers (missing ones take the
 * default), plans in seeded order (missing plans pass), each president's national turn, office pay
 * and wear, provincial and economic drift, the countdown to war while the country falls apart, rebel and foreign forces
 * and coups while at war, elections every few turns,
 * attacks, the final count at the turn limit, national governments opening or closing, and the
 * next round's event and presidential cards.
 */
export function resolveConquestRound(
  match: ConquestMatch,
  plans: ConquestPlans,
  choices: ConquestEventChoices = {},
  decisions: ConquestPresidentialDecisions = {},
): ConquestMatch {
  if (match.isOver) return match;
  const turns = withBotTurns(match, { plans, choices, decisions });
  const answered = resolveRoundPresidencies(resolveRoundEvents(match, turns.choices), turns.decisions);
  let next = playPlans(answered, roundPlans(answered, turns.plans));
  next = driftWorld(payAndWear(runRoundNationalTurns(trackIdle(next, turns.plans))));
  next = runMatchCollapse(next);
  next = { ...settleWar(toppleLostCapitals(runMatchHostiles(next))), turn: next.turn + 1 };
  if (isElectionTurn(next)) next = scoreHoldings(holdMatchElections(next));
  const settled = finishMatchIfDone(settleWar(attackExposed(next)));
  return drawRoundEvents(syncRoundPresidencies(settled));
}

/**
 * A seat leaves for good: a bot takes over its party, armies, office and points and plays on as one
 * more rival, so the match stays alive and never waits for it again.
 */
export function leaveConquestMatch(match: ConquestMatch, seatId: string): ConquestMatch {
  const seat = findSeat(match, seatId);
  if (!seat || seat.left || match.isOver) return match;
  const seats = match.seats.map((entry) =>
    entry.id === seatId ? { ...entry, left: true, ai: false, bot: true } : entry,
  );
  const left = appendLog({ ...match, seats }, { turn: match.turn, kind: 'left', seat: seatId });
  return finishMatchIfDone(settleWar(left));
}
