import { clamp } from '../utils.js';
import {
  HEAT_DECAY,
  MAX_PATH_RANK,
  PATH_COMMAND_RANK,
  PATH_COSTS,
  PATH_REGIONAL_RANK,
  REBEL_LEADER_RENOWN,
} from './constants.js';
import { realIncome, shiftNation } from './economy.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import { TRADES } from './trades.js';
import type { CareerDelta } from './trades.js';
import { seasonsInTrade } from './life.js';
import type { ConquestPath, ConquestPlayer, ConquestState, ConquestTrade } from './types.js';

export const CAREER_DEFAULTS: Pick<ConquestPlayer, 'path' | 'rank' | 'heat'> = {
  path: 'none',
  rank: 0,
  heat: 0,
};

/** Fills the path fields that saves from before career paths do not have. */
export function withCareerDefaults<P extends ConquestPlayer>(player: P): P {
  return { ...CAREER_DEFAULTS, ...player };
}

/** Applies stat changes to the player, each kept inside its range. */
export function shiftCareer(player: ConquestPlayer, delta: CareerDelta): ConquestPlayer {
  return {
    ...player,
    funds: Math.max(0, player.funds + (delta.funds ?? 0)),
    renown: clamp(player.renown + (delta.renown ?? 0), 0, 100),
    security: clamp(player.security + (delta.security ?? 0), 0, 100),
    supplies: clamp(player.supplies + (delta.supplies ?? 0), 0, 100),
    rank: clamp(player.rank + (delta.rank ?? 0), 0, MAX_PATH_RANK),
    heat: clamp(player.heat + (delta.heat ?? 0), 0, 100),
  };
}

export const PROMOTION_CHANCE: Partial<Record<ConquestTrade, number>> = Object.fromEntries(
  Object.entries(TRADES).map(([trade, { promotion = 0 }]) => [trade, promotion]),
);

const SPY_COURSE: CareerDelta = { funds: -PATH_COSTS.spyCourse, rank: 1 };

/** A job gone wrong: no loot, bail to pay and the police a step closer. */
const BOTCHED_JOB: CareerDelta = { funds: -10, renown: -2, heat: 15 };
const HEAT_PER_CERTAIN_FAILURE = 150;

/** Chance that a criminal's next job goes wrong: none when cold, two in three when burning. */
export function botchChance({ path, heat }: ConquestPlayer): number {
  return path === 'criminal' ? heat / HEAT_PER_CERTAIN_FAILURE : 0;
}

/** A spy's first shift is the intelligence course. */
export function takesSpyCourse(player: ConquestPlayer): boolean {
  return player.path === 'spy' && player.rank === 0;
}

/** Funds the next `work` costs: the business stake or the spy course, otherwise nothing. */
export function workCost(player: ConquestPlayer): number {
  if (player.path === 'business') return PATH_COSTS.business;
  return takesSpyCourse(player) ? PATH_COSTS.spyCourse : 0;
}

/** The job goes wrong: bail to pay, and the police watching closer. */
export function botchJob(state: ConquestState): ConquestState {
  return {
    ...state,
    player: shiftCareer(state.player, BOTCHED_JOB),
    log: [...state.log, { turn: state.turn, kind: 'botched' }],
  };
}

/** What the next shift pays today, and how likely it is to bring a promotion. */
export function shiftOf(state: ConquestState): { pay: CareerDelta; promotion: number } | null {
  const { player } = state;
  if (player.path === 'none') return null;
  if (takesSpyCourse(player)) return { pay: SPY_COURSE, promotion: 0 };
  const { shift, promotion = 0 } = TRADES[player.path];
  const { funds = 0 } = shift;
  return { pay: { ...shift, funds: funds > 0 ? realIncome(state, funds) : funds }, promotion };
}

export function applyWork(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const { player } = state;
  if (rng() < botchChance(player)) return botchJob(next);
  const { pay, promotion } = shiftOf(state)!;
  const promoted = rng() < promotion ? 1 : 0;
  return {
    ...next,
    player: shiftCareer(next.player, {
      ...pay,
      rank: (pay.rank ?? 0) + promoted,
    }),
  };
}

/** Business money calms a province, wins the player's party goodwill and cheers the markets. */
export function applyInvest(state: ConquestState, province: string): ConquestState {
  const { party } = state.player;
  const invested = withProvince(state, province, (p) => ({
    unrest: clamp(p.unrest - 8, 0, 100),
    ...(party && { support: shiftSupport(p.support, party, 2) }),
  }));
  return shiftNation(
    { ...invested, player: shiftCareer(invested.player, { funds: -PATH_COSTS.invest }) },
    { markets: 1 },
  );
}

/** Leaked files cost the province's governing party support; the snooping draws attention. */
export function applySpyOn(state: ConquestState, province: string): ConquestState {
  const watched = withProvince(state, province, (p) => ({
    support: shiftSupport(p.support, p.governor, -3),
  }));
  return { ...watched, player: shiftCareer(watched.player, { heat: 5 }) };
}

/** What the player's trade gives or takes on its own at the end of the turn. */
export function tradeUpkeep(state: ConquestState): CareerDelta {
  const { path, rank } = state.player;
  return path === 'none' ? {} : (TRADES[path].upkeep?.(rank, seasonsInTrade(state)) ?? {});
}

/** End of turn for the path: the trade's upkeep and cooling heat. */
export function settlePath(state: ConquestState): ConquestPlayer {
  const upkeep = tradeUpkeep(state);
  const funds = realIncome(state, upkeep.funds ?? 0);
  return shiftCareer(state.player, { ...upkeep, funds, heat: -HEAT_DECAY });
}

const COMMANDING_PATHS: readonly ConquestPath[] = ['military', 'police'];

/** Troops per move a military or police officer commands, 0 below PATH_COMMAND_RANK. */
export function pathCommandLimit(player: ConquestPlayer): number {
  const commands = player.status === 'active' && COMMANDING_PATHS.includes(player.path);
  return commands && player.rank >= PATH_COMMAND_RANK ? player.rank - 1 : 0;
}

/** Home province for an officer, plus the state-held neighbours from PATH_REGIONAL_RANK. */
export function pathCommandedProvinces(state: ConquestState): string[] {
  const { player } = state;
  if (!pathCommandLimit(player)) return [];
  const home = state.provinces[player.home]!;
  const region = player.rank >= PATH_REGIONAL_RANK ? [home.id, ...home.adjacent] : [home.id];
  return region.filter((id) => state.provinces[id]!.force === 'state');
}

/** A civilian who moves enough people to raise rebels: a known member of a party, out of office. */
export function leadsRebels({ status, office, party, renown }: ConquestPlayer): boolean {
  return status === 'active' && office === 'civilian' && !!party && renown >= REBEL_LEADER_RENOWN;
}

/** A well-known civilian party leader may arm the rebels holding their home province. */
export function canArmRebels(state: ConquestState, province: string): boolean {
  const { player } = state;
  const held = state.provinces[province]?.force;
  return (
    state.warMode &&
    leadsRebels(player) &&
    province === player.home &&
    (held === 'rebels' || held === 'resistance')
  );
}
