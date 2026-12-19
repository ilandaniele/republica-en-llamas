import { clamp } from '../../utils.js';
import { AI_PARTIES } from '../constants.js';
import { createConquestGame, isConquestProvince } from '../setup.js';
import { MATCH_MAX_SEATS, MATCH_MIN_SEATS, MATCH_TURN_LIMITS } from './constants.js';
import type { ConquestMatch, ConquestMatchOptions, ConquestSeatOptions } from './types.js';

function assertSeats(seats: readonly ConquestSeatOptions[]): void {
  if (seats.length < MATCH_MIN_SEATS || seats.length > MATCH_MAX_SEATS)
    throw new Error(`A match needs ${MATCH_MIN_SEATS}-${MATCH_MAX_SEATS} seats`);
  if (new Set(seats.map((seat) => seat.id)).size !== seats.length) throw new Error('Seat ids must be unique');
  if (new Set(seats.map((seat) => seat.party)).size !== seats.length)
    throw new Error('Each seat needs its own party');
  for (const seat of seats) {
    if (!AI_PARTIES.includes(seat.party)) throw new Error(`Unknown party: ${seat.party}`);
    if (!isConquestProvince(seat.home)) throw new Error(`Unknown province: ${seat.home}`);
  }
}

export function matchTurnLimit(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return MATCH_TURN_LIMITS.default;
  return clamp(Math.round(value), MATCH_TURN_LIMITS.min, MATCH_TURN_LIMITS.max);
}

/** Shared world from the solo setup; every seat starts as a civilian member of its lobby party. */
export function createConquestMatch(seed: number, options: ConquestMatchOptions): ConquestMatch {
  assertSeats(options.seats);
  const seats = options.seats.map((seat) => {
    const solo = createConquestGame(seed, { playerName: seat.name, home: seat.home });
    return {
      id: seat.id,
      career: { ...solo.player, party: seat.party },
      score: 0,
      idleRounds: 0,
      left: false,
    };
  });
  const world = createConquestGame(seed, {
    playerName: '',
    home: options.seats[0]!.home,
    turnLimit: matchTurnLimit(options.turnLimit),
  });
  return {
    version: 1,
    seed,
    rngStep: world.rngStep,
    turn: world.turn,
    turnLimit: world.turnLimit,
    electionEvery: world.electionEvery,
    provinces: world.provinces,
    seats,
    log: [],
    isOver: false,
    winners: [],
  };
}
