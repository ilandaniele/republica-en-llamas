import { clamp } from '../../utils.js';
import { AI_PARTIES, COSTS } from '../constants.js';
import { createConquestGame, isConquestProvince } from '../setup.js';
import { shiftSupport } from '../support.js';
import { MATCH_MAX_SEATS, MATCH_MIN_SEATS, MATCH_TURN_LIMITS } from './constants.js';
import { foundedPartyKey, parseFoundedParty } from './schema.js';
import { updateProvince, updateSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchOptions, ConquestSeat, ConquestSeatOptions } from './types.js';
import { startingArmies } from './war.js';

function assertUnique(values: readonly string[], message: string): void {
  if (new Set(values).size !== values.length) throw new Error(message);
}

function assertSeats(options: ConquestMatchOptions): void {
  const { seats } = options;
  if (seats.length < MATCH_MIN_SEATS || seats.length > MATCH_MAX_SEATS)
    throw new Error(`A match needs ${MATCH_MIN_SEATS}-${MATCH_MAX_SEATS} seats`);
  assertUnique(
    seats.map((seat) => seat.id),
    'Seat ids must be unique',
  );
  assertUnique(
    seats.map((seat) => seat.party),
    'Each seat needs its own party',
  );
  const founded = seats.flatMap((seat) => (seat.founded ? [seat.founded] : []));
  assertUnique(founded.map(foundedPartyKey), 'Founded party names must be unique');
  assertUnique(
    founded.map((party) => party.color),
    'Founded party colours must be unique',
  );
  if (options.warMode)
    assertUnique(
      seats.map((seat) => seat.home),
      'War rooms need a different home per seat',
    );
  for (const seat of seats) {
    if (!AI_PARTIES.includes(seat.party)) throw new Error(`Unknown party: ${seat.party}`);
    if (!isConquestProvince(seat.home)) throw new Error(`Unknown province: ${seat.home}`);
    if (seat.founded && !parseFoundedParty(seat.founded)) throw new Error('Invalid founded party');
  }
}

export function matchTurnLimit(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return MATCH_TURN_LIMITS.default;
  return clamp(Math.round(value), MATCH_TURN_LIMITS.min, MATCH_TURN_LIMITS.max);
}

/**
 * Founding a party, as in the solo game: it costs funds, starts from nothing but a foothold at home,
 * and replaces the established party whose slot it takes on the map.
 */
function foundParty(match: ConquestMatch, seat: ConquestSeat): ConquestMatch {
  const { party, home } = seat.career;
  const emptied = Object.keys(match.provinces).reduce(
    (next, id) =>
      updateProvince(next, id, (p) => ({ support: shiftSupport(p.support, party, -p.support[party]) })),
    match,
  );
  const rooted = updateProvince(emptied, home, (p) => ({ support: shiftSupport(p.support, party, 6) }));
  return updateSeat(rooted, seat.id, (current) => ({
    career: {
      ...current.career,
      funds: current.career.funds - COSTS.foundParty,
      renown: clamp(current.career.renown + 2, 0, 100),
    },
  }));
}

function newSeat(seed: number, options: ConquestSeatOptions): ConquestSeat {
  const solo = createConquestGame(seed, { playerName: options.name, home: options.home });
  return {
    id: options.id,
    career: { ...solo.player, party: options.party },
    score: 0,
    idleRounds: 0,
    left: false,
    founded: options.founded ? parseFoundedParty(options.founded) : null,
    event: null,
  };
}

/** Shared world from the solo setup; every seat starts as a civilian member of its lobby party. */
export function createConquestMatch(seed: number, options: ConquestMatchOptions): ConquestMatch {
  assertSeats(options);
  const seats = options.seats.map((seat) => newSeat(seed, seat));
  const world = createConquestGame(seed, {
    playerName: '',
    home: options.seats[0]!.home,
    turnLimit: matchTurnLimit(options.turnLimit),
  });
  const match: ConquestMatch = {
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
    war: null,
    events: options.events ?? false,
  };
  const founded = seats.filter((seat) => seat.founded).reduce(foundParty, match);
  return options.warMode ? startingArmies(founded) : founded;
}
