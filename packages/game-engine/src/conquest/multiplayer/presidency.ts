import type { EventCard } from '../../types.js';
import {
  drawPresidentialCard,
  holdsPresidency,
  presidentialCard,
  presidentialDecisionError,
  resolvePresidentialDecision,
  runNationalTurn,
  syncPresidency,
} from '../presidency.js';
import type { ConquestPresidency, PresidentialDecision } from '../types.js';
import { findSeat, isSeatActive } from './seats.js';
import type {
  ConquestMatch,
  ConquestPresidencySummary,
  ConquestPresidentialDecisions,
  ConquestSeat,
} from './types.js';
import { playSeat, seatView } from './view.js';

/** The classic card a seat must answer this round, or null when it does not govern the country. */
export function seatPresidentialCard(match: ConquestMatch, seatId: string): EventCard | null {
  const seat = findSeat(match, seatId);
  if (!seat?.presidency || !isSeatActive(seat) || match.isOver) return null;
  const view = seatView(match, seatId);
  return holdsPresidency(view) ? presidentialCard(view) : null;
}

/** Why a seat cannot give this answer to its classic card, or null. */
export function seatPresidentialError(
  match: ConquestMatch,
  seatId: string,
  decision: PresidentialDecision,
): 'no_presidency' | 'bad_decision' | null {
  if (!seatPresidentialCard(match, seatId)) return 'no_presidency';
  return presidentialDecisionError(seatView(match, seatId), decision);
}

/** The answer used when the timer runs out: the first option, or sending the bill to Congress. */
export function defaultPresidentialDecision(card: EventCard): PresidentialDecision {
  return card.isLaw ? { congress: 'vote' } : { choice: 0 };
}

/** Caretaker AI: sends bills to Congress and picks the option that leaves approval and peace highest. */
export function planPresidentialDecisionAi(
  match: ConquestMatch,
  seatId: string,
): PresidentialDecision | null {
  const card = seatPresidentialCard(match, seatId);
  if (!card) return null;
  if (card.isLaw) return { congress: 'vote' };
  const view = seatView(match, seatId);
  const outlook = (choice: number) => {
    const { political } = resolvePresidentialDecision(view, { choice }).presidency!.game;
    return political.popularity + political.socialStability;
  };
  const ranked = card.choices.map((_, choice) => ({ choice, value: outlook(choice) }));
  return { choice: ranked.reduce((best, next) => (next.value > best.value ? next : best)).choice };
}

/** Answers every pending classic card: the seat's own valid answer, else the AI's or the default. */
export function resolveRoundPresidencies(
  match: ConquestMatch,
  decisions: ConquestPresidentialDecisions,
): ConquestMatch {
  return match.seats.reduce((next, seat) => {
    const card = seatPresidentialCard(next, seat.id);
    if (!card) return next;
    const given = decisions[seat.id];
    const decision =
      given && !seatPresidentialError(next, seat.id, given)
        ? given
        : (seat.ai && planPresidentialDecisionAi(next, seat.id)) || defaultPresidentialDecision(card);
    return playSeat(next, seat.id, (view) => resolvePresidentialDecision(view, decision));
  }, match);
}

/** Each president's classic turn advances; approval moves their party, a classic game over ousts them. */
export function runRoundNationalTurns(match: ConquestMatch): ConquestMatch {
  return match.seats.reduce(
    (next, seat) => (seat.presidency ? playSeat(next, seat.id, runNationalTurn) : next),
    match,
  );
}

const governs = ({ career }: ConquestSeat) =>
  Number(career.status === 'active' && career.office === 'presidente');

/**
 * Former presidents lose their national government and then the new one opens theirs, so it inherits a
 * settled country; the president's next classic card follows.
 */
export function syncRoundPresidencies(match: ConquestMatch): ConquestMatch {
  return [...match.seats]
    .sort((a, b) => governs(a) - governs(b))
    .reduce(
      (next, { id }) =>
        playSeat(next, id, (view) =>
          next.isOver ? syncPresidency(view) : drawPresidentialCard(syncPresidency(view)),
        ),
      match,
    );
}

export function presidencySummary(presidency: ConquestPresidency): ConquestPresidencySummary {
  const { political, economic } = presidency.game;
  return {
    approval: Math.round(political.popularity),
    inflation: Math.round(economic.inflation),
    since: presidency.since,
  };
}
