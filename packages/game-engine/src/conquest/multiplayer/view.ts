import { CONQUEST_DEFAULTS } from '../constants.js';
import { nationalEconomy } from '../economy.js';
import { withCareerDefaults } from '../paths.js';
import { inheritEconomy } from '../presidency.js';
import { openingCampaign } from '../politics/state.js';
import { civilian } from '../setup.js';
import type { ConquestLogEntry, ConquestPlayer, ConquestState } from '../types.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { personalPolitics, viewPolitics } from './politicsView.js';
import { appendLog, customParties, findSeat, presidentSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchLogEntry, ConquestSeat } from './types.js';

/** Recent battles in the solo log shape, so the solo war overlay can draw them. */
function battleLog(match: ConquestMatch): ConquestLogEntry[] {
  return match.log.flatMap((entry) =>
    entry.kind === 'battle'
      ? [
          {
            turn: entry.turn,
            kind: 'battle' as const,
            from: entry.from,
            to: entry.to,
            attacker: entry.attacker.force,
            won: entry.won,
          },
        ]
      : [],
  );
}

/** Every province under some seat's army, true for this one's. */
function heldBy(holders: Record<string, string>, seatId: string): Record<string, boolean> {
  return Object.fromEntries(Object.entries(holders).map(([id, holder]) => [id, holder === seatId]));
}

type Viewer = Omit<ConquestSeat, 'career' | 'idleRounds' | 'left'> & { career: ConquestPlayer };

function viewAs(match: ConquestMatch, seat: Viewer, actionPoints: number): ConquestState {
  const politics = viewPolitics(match, seat);
  return {
    version: 1,
    seed: match.seed,
    rngStep: match.rngStep,
    turn: match.turn,
    turnLimit: match.turnLimit,
    electionEvery: match.electionEvery,
    warMode: !!match.war,
    actionPoints: Math.min(actionPoints, CONQUEST_DEFAULTS.actionPoints),
    score: seat.score,
    provinces: match.provinces,
    player: withCareerDefaults(seat.career),
    playerParty: null,
    customParties: customParties(match),
    ...(match.scenarioId && { scenarioId: match.scenarioId }),
    pendingEvent: null,
    ...(seat.presidency && { presidency: seat.presidency }),
    ...(match.economy && { economy: match.economy }),
    ...(politics && { politics }),
    ...(seat.life && { life: seat.life }),
    ...(seat.cells && { cells: seat.cells }),
    ...(match.siege && { siege: true }),
    ...(match.crisisTurns && { crisisTurns: match.crisisTurns }),
    ...(match.electionsFrom && { electionsFrom: match.electionsFrom }),
    ...(match.war && { held: heldBy(match.war.holders, seat.id) }),
    log: battleLog(match),
    isOver: match.isOver,
  };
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
  return viewAs(match, seat, actionPoints);
}

/** Someone with no party, office or army: the country as nobody's own. */
export function bystanderView(match: ConquestMatch): ConquestState {
  const { home } = match.seats[0]!.career;
  const nobody: Viewer = {
    id: '',
    score: 0,
    career: civilian({ playerName: '', home }),
    politics: openingCampaign(match.turn),
  };
  return viewAs(match, nobody, 0);
}

/** Shared state only. Prices the country moved reach the sitting president's government too. */
export function absorbWorld(match: ConquestMatch, view: ConquestState): ConquestMatch {
  const { siege: _siege, ...calm } = match;
  const economy = nationalEconomy(view);
  const world: ConquestMatch = {
    ...calm,
    provinces: view.provinces,
    rngStep: view.rngStep,
    ...(economy && { economy }),
    ...(view.siege && { siege: true }),
    ...(match.politics && view.politics && { politics: { ...match.politics, wear: view.politics.wear } }),
  };
  const moved = economy?.inflation !== match.economy?.inflation || economy?.dollar !== match.economy?.dollar;
  if (view.presidency || !moved) return world;
  const seats = world.seats.map((seat) =>
    seat.presidency
      ? { ...seat, presidency: { ...seat.presidency, game: inheritEconomy(seat.presidency.game, world) } }
      : seat,
  );
  return { ...world, seats };
}

/** Writes a seat view back: the shared world, plus everything that belongs to that seat. */
export function absorbView(match: ConquestMatch, seatId: string, view: ConquestState): ConquestMatch {
  const world = absorbWorld(match, view);
  const seats = world.seats.map((entry) => {
    if (entry.id !== seatId) return entry;
    const { cells: _cells, ...seat } = entry;
    return {
      ...seat,
      career: { ...view.player, party: seat.career.party },
      score: view.score,
      presidency: view.presidency ?? null,
      ...(view.life && { life: view.life }),
      ...(view.cells && { cells: view.cells }),
      ...(view.politics && { politics: personalPolitics(view.politics) }),
    };
  });
  return { ...world, seats };
}

/** Solo lines the match writes itself, with every side named. */
const TOLD_APART: readonly ConquestLogEntry['kind'][] = [
  'battle',
  'event',
  'election',
  'reelection',
  'civil_war',
  'uprising',
  'restored',
  'war_outbreak',
];

function matchEntry(seat: string | null, entry: ConquestLogEntry): ConquestMatchLogEntry[] {
  const { turn, kind } = entry;
  if (TOLD_APART.includes(kind)) return [];
  if (kind === 'economy' || kind === 'crisis') return [entry];
  if (seat && kind === 'ousted') return [{ turn, kind, seat, reason: entry.reason }];
  if (seat && kind === 'assassinated') return [{ turn, kind, seat }];
  return [{ turn, kind: 'solo', seat, entry }];
}

/** Copies to the match log what a solo rule wrote in the log of a view. */
export function appendViewLog(
  match: ConquestMatch,
  seat: string | null,
  entries: readonly ConquestLogEntry[],
): ConquestMatch {
  return appendLog(match, ...entries.flatMap((entry) => matchEntry(seat, entry)));
}

type SoloRule = (view: ConquestState) => ConquestState;

/** Plays a solo rule as one seat and writes the outcome back. */
export function playSeat(match: ConquestMatch, seatId: string, rule: SoloRule): ConquestMatch {
  const before: ConquestState = { ...seatView(match, seatId), log: [] };
  const after = rule(before);
  return after === before ? match : appendViewLog(absorbView(match, seatId, after), seatId, after.log);
}

/**
 * Plays a solo rule about the country once for everyone, from the seat of its president when a player
 * governs and from nobody's otherwise.
 */
export function playNation(match: ConquestMatch, rule: SoloRule): ConquestMatch {
  const president = presidentSeat(match);
  const before: ConquestState = {
    ...(president ? seatView(match, president.id) : bystanderView(match)),
    log: [],
  };
  const after = rule(before);
  if (after === before) return match;
  const next = president ? absorbView(match, president.id, after) : absorbWorld(match, after);
  return appendViewLog(next, null, after.log);
}
