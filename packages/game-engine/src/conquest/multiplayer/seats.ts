import { CONQUEST_DEFAULTS } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import type { ConquestState } from '../types.js';
import { MATCH_ACTIONS_PER_ROUND, MATCH_LOG_LIMIT } from './constants.js';
import type { ConquestMatch, ConquestMatchLogEntry, ConquestSeat } from './types.js';

export function findSeat(match: ConquestMatch, seatId: string): ConquestSeat | undefined {
  return match.seats.find((seat) => seat.id === seatId);
}

export function isSeatActive(seat: ConquestSeat): boolean {
  return !seat.left && seat.career.status === 'active';
}

export function takenParties(match: ConquestMatch): AiPartyId[] {
  return match.seats.map((seat) => seat.career.party);
}

/**
 * The single-player state as one seat sees it, so the solo rules, actions and map work unchanged.
 * Other seats' parties are just more rival parties on the shared provinces.
 */
export function seatView(
  match: ConquestMatch,
  seatId: string,
  actionPoints: number = MATCH_ACTIONS_PER_ROUND,
): ConquestState {
  const seat = findSeat(match, seatId);
  if (!seat) throw new Error(`Unknown seat: ${seatId}`);
  return {
    version: 1,
    seed: match.seed,
    rngStep: match.rngStep,
    turn: match.turn,
    turnLimit: match.turnLimit,
    electionEvery: match.electionEvery,
    warMode: false,
    actionPoints: Math.min(actionPoints, CONQUEST_DEFAULTS.actionPoints),
    score: seat.score,
    provinces: match.provinces,
    player: seat.career,
    playerParty: null,
    pendingEvent: null,
    log: [],
    isOver: match.isOver,
  };
}

/** Writes a seat view back: shared provinces and RNG step, plus that seat's career and score. */
export function absorbView(match: ConquestMatch, seatId: string, view: ConquestState): ConquestMatch {
  return {
    ...absorbWorld(match, view),
    seats: match.seats.map((seat) =>
      seat.id === seatId
        ? { ...seat, career: { ...view.player, party: seat.career.party }, score: view.score }
        : seat,
    ),
  };
}

export function absorbWorld(match: ConquestMatch, view: Pick<ConquestState, 'provinces' | 'rngStep'>) {
  return { ...match, provinces: view.provinces, rngStep: view.rngStep };
}

export function appendLog(match: ConquestMatch, ...entries: ConquestMatchLogEntry[]): ConquestMatch {
  if (!entries.length) return match;
  return { ...match, log: [...match.log, ...entries].slice(-MATCH_LOG_LIMIT) };
}

/** Seats by score, best first; ties keep seat order. */
export function matchStandings(match: ConquestMatch): ConquestSeat[] {
  return [...match.seats].sort((a, b) => b.score - a.score);
}
