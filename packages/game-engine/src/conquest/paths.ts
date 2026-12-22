import { clamp } from '../utils.js';
import {
  DIVIDEND_PER_RANK,
  HEAT_DECAY,
  MAX_PATH_RANK,
  PATH_COMMAND_RANK,
  PATH_COSTS,
  PATH_REGIONAL_RANK,
  REBEL_LEADER_RENOWN,
} from './constants.js';
import { realIncome, shiftNation } from './economy.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type {
  ConquestEventChoice,
  ConquestPath,
  ConquestPlayer,
  ConquestState,
  ConquestTrade,
} from './types.js';

type CareerDelta = Omit<ConquestEventChoice, 'support' | 'unrest'>;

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

const WORK_PAY: Record<ConquestTrade, CareerDelta> = {
  worker: { funds: 8, renown: 1 },
  business: { funds: -PATH_COSTS.business, rank: 1 },
  military: { funds: 2, renown: 1 },
  police: { funds: 2, renown: 1 },
  spy: { funds: 4 },
  criminal: { funds: 18, renown: 2, heat: 15 },
};

export const PROMOTION_CHANCE: Partial<Record<ConquestTrade, number>> = {
  military: 0.5,
  police: 0.5,
  spy: 0.4,
  criminal: 0.4,
};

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

export function applyWork(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const { player } = state;
  if (rng() < botchChance(player)) {
    return {
      ...next,
      player: shiftCareer(player, BOTCHED_JOB),
      log: [...next.log, { turn: state.turn, kind: 'botched' }],
    };
  }
  const course = takesSpyCourse(player);
  const pay = course ? SPY_COURSE : WORK_PAY[player.path as ConquestTrade];
  const chance = course ? 0 : (PROMOTION_CHANCE[player.path as ConquestTrade] ?? 0);
  const promoted = rng() < chance ? 1 : 0;
  const { funds = 0 } = pay;
  return {
    ...next,
    player: shiftCareer(next.player, {
      ...pay,
      funds: funds > 0 ? realIncome(state, funds) : funds,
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

/** End of turn for the path: business dividends and cooling heat. */
export function settlePath(state: ConquestState): ConquestPlayer {
  const { player } = state;
  const dividends = player.path === 'business' ? realIncome(state, player.rank * DIVIDEND_PER_RANK) : 0;
  return { ...player, funds: player.funds + dividends, heat: Math.max(0, player.heat - HEAT_DECAY) };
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
