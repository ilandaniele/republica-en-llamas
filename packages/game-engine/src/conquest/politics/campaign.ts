import { clamp } from '../../utils.js';
import { turnsUntilElection } from '../elections.js';
import { shiftCareer } from '../paths.js';
import { reachableProvinces } from '../rules.js';
import type { ConquestActionError } from '../rules.js';
import { rollBetween, shiftSupport, stepRng, withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { presidentialContenders } from './race.js';
import { gainMomentum, logPolitics } from './state.js';

/** Turns before an election when rallies and ads count, the voting turn included. */
export const CAMPAIGN_TURNS = 2;
export const CAMPAIGN_COSTS = { rally: 8, ads: 18 } as const;
export const ADS_MOMENTUM = 4;
export const RALLY = { support: 2, renown: 2, momentum: [1, 3] } as const;

const DEBATE_SWING = 3;

export function inCampaign(state: ConquestState): boolean {
  return !!state.politics && turnsUntilElection(state) < CAMPAIGN_TURNS;
}

/** The player has someone to campaign for: their own race, their seat or their party's candidate. */
export function hasRace(state: ConquestState): boolean {
  const { status, candidacy, office, party } = state.player;
  if (status !== 'active' || !party) return false;
  if (candidacy || office !== 'civilian') return true;
  return presidentialContenders(state).some((entry) => entry.party === party);
}

function campaignError(state: ConquestState, cost: number): ConquestActionError | null {
  if (!inCampaign(state)) return 'no_campaign';
  if (!state.player.party) return 'needs_party';
  if (!hasRace(state)) return 'no_race';
  return state.player.funds < cost ? 'needs_funds' : null;
}

export const adsError = (state: ConquestState) => campaignError(state, CAMPAIGN_COSTS.ads);

export function rallyError(state: ConquestState, province: string): ConquestActionError | null {
  const reach = reachableProvinces(state).includes(province) ? null : 'out_of_reach';
  return campaignError(state, CAMPAIGN_COSTS.rally) ?? reach;
}

/** A full square: votes there, a name that travels and some national momentum. */
export function applyRally(state: ConquestState, province: string): ConquestState {
  const [rng, next] = stepRng(state);
  const party = state.player.party!;
  const held = withProvince(next, province, (p) => ({
    support: shiftSupport(p.support, party, RALLY.support),
  }));
  const player = shiftCareer(held.player, { funds: -CAMPAIGN_COSTS.rally, renown: RALLY.renown });
  return gainMomentum({ ...held, player }, rollBetween(rng, ...RALLY.momentum));
}

export function applyAds(state: ConquestState): ConquestState {
  const player = shiftCareer(state.player, { funds: -CAMPAIGN_COSTS.ads });
  return gainMomentum({ ...state, player }, ADS_MOMENTUM);
}

/** Chance that going on the attack in a debate pays off: renown helps, but a president defends a record. */
export function debateChance(state: ConquestState): number {
  if (state.presidency) return clamp(state.presidency.game.political.popularity / 100, 0.2, 0.6);
  return 0.5 + state.player.renown / 400;
}

/** Going on the attack in a debate: it can make the campaign or sink it. */
export function attackInDebate(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const won = rng() < debateChance(state);
  return logPolitics(gainMomentum(next, won ? DEBATE_SWING : -DEBATE_SWING), { kind: 'debate', won });
}
