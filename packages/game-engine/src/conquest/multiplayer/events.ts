import { CAPITAL } from '../constants.js';
import { canChooseEventOption, resolveConquestEvent } from '../events.js';
import { drawTurnCard } from '../politics/schedule.js';
import type { ConquestState } from '../types.js';
import { appendLog, findSeat, isSeatActive, updateSeat } from './seats.js';
import type { ConquestEventChoices, ConquestMatch, EventChoice } from './types.js';
import { absorbView, playSeat, seatView } from './view.js';
import { dropLostHolders, toppleSeat } from './war.js';

/** A seat's view with its own event card pending, for the solo event rules and modal. */
export function seatEventView(match: ConquestMatch, seatId: string): ConquestState {
  return { ...seatView(match, seatId), pendingEvent: findSeat(match, seatId)?.event ?? null };
}

/** The answer used when the timer runs out: the second option, unless the seat cannot afford it. */
export function defaultEventChoice(match: ConquestMatch, seatId: string): EventChoice {
  return canChooseEventOption(seatEventView(match, seatId), 1) ? 1 : 0;
}

/** Why a seat cannot pick this answer, or null. */
export function eventChoiceError(
  match: ConquestMatch,
  seatId: string,
  choice: EventChoice,
): 'no_event' | null {
  const seat = findSeat(match, seatId);
  if (!seat || !isSeatActive(seat) || match.isOver) return 'no_event';
  return canChooseEventOption(seatEventView(match, seatId), choice) ? null : 'no_event';
}

/** Applies one seat's answer (or the default) and clears its card. */
export function resolveSeatEvent(match: ConquestMatch, seatId: string, choice?: EventChoice): ConquestMatch {
  const seat = findSeat(match, seatId);
  if (!seat?.event) return match;
  if (!isSeatActive(seat)) return updateSeat(match, seatId, () => ({ event: null }));
  const picked =
    choice !== undefined && !eventChoiceError(match, seatId, choice)
      ? choice
      : defaultEventChoice(match, seatId);
  const resolved = playSeat(match, seatId, (view) =>
    resolveConquestEvent({ ...view, pendingEvent: seat.event! }, picked),
  );
  const next = updateSeat(resolved, seatId, () => ({ event: null }));
  const { cardId, province } = seat.event;
  return appendLog(next, { turn: match.turn, kind: 'event', seat: seatId, cardId, province, choice: picked });
}

export function resolveRoundEvents(match: ConquestMatch, choices: ConquestEventChoices): ConquestMatch {
  return match.seats.reduce((next, seat) => resolveSeatEvent(next, seat.id, choices[seat.id]), match);
}

/**
 * Deals one solo card to a seat, a political date if one is due, and applies what happens on the draw.
 * A coup topples the seat with the multiplayer rules; a fatal attack ends its race.
 */
function drawSeatEvent(match: ConquestMatch, seatId: string): ConquestMatch {
  const drawn = drawTurnCard({ ...seatView(match, seatId), log: [] });
  const pending = drawn.pendingEvent!;
  if (pending.cardId === 'coup') {
    const toppled = toppleSeat({ ...match, rngStep: drawn.rngStep }, seatId);
    return updateSeat(toppled, seatId, () => ({
      event: { cardId: 'coup', province: CAPITAL, outcome: 'uprising' },
    }));
  }
  const next = dropLostHolders(absorbView(match, seatId, drawn));
  if (drawn.player.status === 'dead')
    return appendLog(
      updateSeat(next, seatId, () => ({ event: null })),
      {
        turn: match.turn,
        kind: 'assassinated',
        seat: seatId,
      },
    );
  return updateSeat(next, seatId, () => ({ event: pending }));
}

/** Every seat still in the race draws its card for the coming round. */
export function drawRoundEvents(match: ConquestMatch): ConquestMatch {
  if (!match.events || match.isOver) return match;
  return match.seats.reduce(
    (next, seat) => (isSeatActive(findSeat(next, seat.id)!) ? drawSeatEvent(next, seat.id) : next),
    match,
  );
}
