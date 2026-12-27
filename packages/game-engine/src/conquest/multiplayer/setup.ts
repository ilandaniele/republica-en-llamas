import type { ScenarioId } from '../../types.js';
import { clamp } from '../../utils.js';
import { AI_PARTIES, CAPITAL, CONQUEST_TRADES, COSTS } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { withLifeDefaults } from '../life.js';
import { openingCampaign } from '../politics/state.js';
import { CONQUEST_SCENARIOS } from '../scenarios.js';
import { createConquestGame, isConquestProvince } from '../setup.js';
import { shiftSupport } from '../support.js';
import { rivalHeadStart } from './incumbent.js';
import { MATCH_MAX_SEATS, MATCH_MIN_SEATS, MATCH_TURN_LIMITS } from './constants.js';
import { foundedPartyKey, parseFoundedParty } from './schema.js';
import { interimGovernment, settleMatchGovernment } from './politics.js';
import { sharedPolitics } from './politicsView.js';
import { syncRoundPresidencies } from './presidency.js';
import { updateProvince, updateSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchOptions, ConquestSeat, ConquestSeatOptions } from './types.js';
import { startingArmies } from './war.js';

function assertUnique(values: readonly string[], message: string): void {
  if (new Set(values).size !== values.length) throw new Error(message);
}

/** Party slots a scenario draws an era party over (the 1982 junta); only its sitting president plays them. */
export function scenarioDrawnParties(scenarioId: ScenarioId | null | undefined): AiPartyId[] {
  if (!scenarioId) return [];
  const { customParties = {} } = CONQUEST_SCENARIOS[scenarioId];
  return AI_PARTIES.filter((party) => customParties[party] && !customParties[party].isOpen);
}

/** What a seat plays when it starts as the scenario's sitting president: the governing party, from the capital. */
export function scenarioPresidentSeat(
  scenarioId: ScenarioId,
): Required<Pick<ConquestSeatOptions, 'party' | 'home' | 'founded'>> {
  return { party: CONQUEST_SCENARIOS[scenarioId].president.party, home: CAPITAL, founded: null };
}

function assertPresident({ seats, scenarioId, president }: ConquestMatchOptions): void {
  if (president === undefined) return;
  if (!scenarioId) throw new Error('Only a scenario has a sitting president');
  const seat = seats.find(({ id }) => id === president);
  const { party, home } = scenarioPresidentSeat(scenarioId);
  if (!seat || seat.party !== party || seat.home !== home || seat.founded)
    throw new Error('The sitting president leads the governing party from the capital');
}

function assertSeats(options: ConquestMatchOptions): void {
  const { seats, president } = options;
  if (options.scenarioId !== undefined && !Object.hasOwn(CONQUEST_SCENARIOS, options.scenarioId))
    throw new Error(`Unknown scenario: ${String(options.scenarioId)}`);
  const drawn = scenarioDrawnParties(options.scenarioId);
  if (seats.some((seat) => seat.id !== president && drawn.includes(seat.party)))
    throw new Error('Party unavailable in this scenario');
  assertPresident(options);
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
    if (seat.trade && !CONQUEST_TRADES.includes(seat.trade)) throw new Error(`Unknown trade: ${seat.trade}`);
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

/** A civilian, or the sitting president of the scenario given, as the solo game starts them. */
function newSeat(seed: number, options: ConquestSeatOptions, governed?: ScenarioId): ConquestSeat {
  const solo = createConquestGame(seed, {
    playerName: options.name,
    home: options.home,
    ...(governed && { scenarioId: governed, startAs: 'president' }),
  });
  const { life: _unlived, ...blank } = solo;
  const player = {
    ...solo.player,
    ...(governed && { name: options.name }),
    path: options.trade ?? ('none' as const),
  };
  const { life } = withLifeDefaults({ ...blank, player });
  return {
    id: options.id,
    career: { ...player, party: options.party },
    score: 0,
    idleRounds: 0,
    left: false,
    founded: options.founded ? parseFoundedParty(options.founded) : null,
    event: null,
    life: life!,
    politics: openingCampaign(solo.turn),
    ...(options.bot && { bot: true }),
    ...(governed && { incumbent: true }),
  };
}

/** A party founded over the governing one takes its place on the map, not the presidency. */
function keepEstablishedRuler(match: ConquestMatch): ConquestMatch {
  const { politics, seats } = match;
  const isRuling = (seat: ConquestSeat) => seat.founded && seat.career.party === politics?.government?.party;
  if (!politics || !seats.some(isRuling)) return match;
  return { ...match, politics: { ...politics, government: interimGovernment(match) } };
}

/**
 * Shared world from the solo setup, optionally painted with a historical scenario; every seat starts
 * as a civilian member of its lobby party, except the one that plays the scenario's sitting president,
 * who gives the others a head start in points.
 */
export function createConquestMatch(seed: number, options: ConquestMatchOptions): ConquestMatch {
  assertSeats(options);
  const { scenarioId, president } = options;
  const seats = options.seats.map((seat) =>
    newSeat(seed, seat, seat.id === president ? scenarioId : undefined),
  );
  const turnLimit = matchTurnLimit(options.turnLimit);
  const world = createConquestGame(seed, {
    playerName: '',
    home: options.seats[0]!.home,
    turnLimit,
    ...(scenarioId && { scenarioId }),
  });
  const headStart = scenarioId && president ? rivalHeadStart(scenarioId, options) : 0;
  const match: ConquestMatch = {
    version: 1,
    seed,
    rngStep: world.rngStep,
    turn: world.turn,
    turnLimit,
    electionEvery: world.electionEvery,
    provinces: world.provinces,
    seats: seats.map((seat) => (seat.incumbent ? seat : { ...seat, score: headStart })),
    log: [],
    isOver: false,
    winners: [],
    war: null,
    warOnCrisis: true,
    ...(world.economy && { economy: world.economy }),
    ...(world.politics && { politics: sharedPolitics(world.politics) }),
    events: options.events ?? false,
    ...(scenarioId && { scenarioId }),
  };
  const founded = keepEstablishedRuler(seats.filter((seat) => seat.founded).reduce(foundParty, match));
  const governed = president ? settleMatchGovernment(syncRoundPresidencies(founded)) : founded;
  return options.warMode ? startingArmies(governed) : governed;
}
