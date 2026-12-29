import { clamp } from '../../utils.js';
import { foundedOwnParty } from '../elections.js';
import { shiftCareer } from '../paths.js';
import type { ConquestActionError } from '../rules.js';
import { shiftSupport, stepRng } from '../support.js';
import type { ConquestState } from '../types.js';
import { localFigure } from './figures.js';
import { breakPacts } from './pacts.js';
import { contestSection, sectionError } from './section.js';
import { REGIONS, regionOf } from './regions.js';
import type { PartyRegion } from './regions.js';
import { INTERNAL_EVERY, logPolitics, updatePolitics } from './state.js';
import type { PartyLine } from './types.js';

export const PARTY_LINES: readonly PartyLine[] = ['moderate', 'popular', 'liberal', 'federal'];

/** Points of support each line is worth by region, before scaling by the party's footing there. */
export const LINE_APPEAL: Record<PartyLine, Partial<Record<PartyRegion, number>>> = {
  moderate: {},
  popular: { north: 4, metro: 3, centre: -3, cuyo: -2 },
  liberal: { centre: 4, cuyo: 3, north: -3, patagonia: -2 },
  federal: { patagonia: 5, north: 2, cuyo: 2, metro: -4 },
};
/** Turns a line must hold before changing it again. */
const LINE_COOLDOWN = 4;
/** Renown lost for abandoning a line; leaving the moderate one is free. */
const TURNCOAT_RENOWN = -5;
/** Share of a line's appeal that reaches a province where nobody knows the party yet. */
const UNKNOWN_FOOTING = 0.25;
const FULL_FOOTING = 20;

export const INTERNAL_COST = 15;
const INTERNAL_WON_RENOWN = 4;
const INTERNAL_LOST_RENOWN = -4;

/** Why the player cannot run the party: only a party they founded, while they lead it. */
export function leadershipError(state: ConquestState): ConquestActionError | null {
  if (!state.politics) return 'politics_off';
  if (!foundedOwnParty(state)) return 'needs_own_party';
  return state.politics.leads ? null : 'not_leader';
}

export function lineError(state: ConquestState, line: PartyLine): ConquestActionError | null {
  const error = leadershipError(state);
  if (error) return error;
  const { politics, turn } = state;
  if (!PARTY_LINES.includes(line) || line === politics!.line) return 'bad_line';
  return turn < politics!.lineReadyAt ? 'line_cooldown' : null;
}

/** Points a change of line moves the party in a region, for a party with full footing there. */
export function lineShift(from: PartyLine, to: PartyLine, region: PartyRegion): number {
  return (LINE_APPEAL[to][region] ?? 0) - (LINE_APPEAL[from][region] ?? 0);
}

/** Changes the party's line: support moves by region and allies who signed the old programme leave. */
export function applyLine(state: ConquestState, line: PartyLine): ConquestState {
  const party = state.player.party!;
  const { line: previous } = state.politics!;
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => {
      const footing = Math.min(1, UNKNOWN_FOOTING + p.support[party] / FULL_FOOTING);
      const delta = lineShift(previous, line, regionOf(id)) * footing;
      return [id, delta ? { ...p, support: shiftSupport(p.support, party, delta) } : p];
    }),
  );
  const renown = previous === 'moderate' ? 0 : TURNCOAT_RENOWN;
  const moved = updatePolitics(
    { ...state, provinces, player: shiftCareer(state.player, { renown }) },
    { line, lineReadyAt: state.turn + LINE_COOLDOWN },
  );
  return breakPacts(logPolitics(moved, { kind: 'line', line }), 'program', 'line');
}

/** Regions a line gains and loses support in, strongest first. */
export function lineRegions(line: PartyLine): { wins: PartyRegion[]; loses: PartyRegion[] } {
  const appeal = (region: PartyRegion) => LINE_APPEAL[line][region] ?? 0;
  const sorted = [...REGIONS].sort((a, b) => Math.abs(appeal(b)) - Math.abs(appeal(a)));
  return {
    wins: sorted.filter((region) => appeal(region) > 0),
    loses: sorted.filter((region) => appeal(region) < 0),
  };
}

/** Chance of beating a rival in the party's internal election. */
export function internalChance(state: ConquestState): number {
  return clamp(0.35 + state.player.renown / 180, 0.35, 0.9);
}

/** The members vote: the player keeps, wins back or loses the leadership. */
export function holdInternal(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const rival = localFigure(rng(), Object.values(state.politics!.nominees));
  const won = rng() < internalChance(state);
  const renown = won ? INTERNAL_WON_RENOWN : INTERNAL_LOST_RENOWN;
  const settled = updatePolitics(
    { ...next, player: shiftCareer(next.player, { renown }) },
    { leads: won, internalDue: state.turn + INTERNAL_EVERY },
  );
  return logPolitics(settled, { kind: 'internal', rival, won });
}

const isMember = (state: ConquestState): boolean => !!state.player.party && !foundedOwnParty(state);

/** A founder calls the members to win the party back; anyone else, to chair their local section. */
export function callInternalError(state: ConquestState): ConquestActionError | null {
  if (state.politics && isMember(state)) return sectionError(state);
  const error = leadershipError(state);
  if (error !== 'not_leader') return error ?? 'already_leader';
  return state.player.funds < INTERNAL_COST ? 'needs_funds' : null;
}

export function callInternal(state: ConquestState): ConquestState {
  if (isMember(state)) return contestSection(state);
  return holdInternal({ ...state, player: shiftCareer(state.player, { funds: -INTERNAL_COST }) });
}

/** A new party starts with its founder in charge and a clean slate. */
export function openOwnParty(state: ConquestState): ConquestState {
  return updatePolitics(state, {
    line: 'moderate',
    leads: true,
    internalDue: state.turn + INTERNAL_EVERY,
    nominees: {},
  });
}
