import { DIVIDEND_PER_RANK, PATH_COSTS } from './constants.js';
import type { ConquestEventChoice, ConquestTrade } from './types.js';

/** The part of an effect that stays with the player: no province and no country. */
export type CareerDelta = Omit<ConquestEventChoice, 'support' | 'unrest' | 'nation'>;

export type TradeGroup = 'service' | 'force' | 'fame' | 'money';

export const TRADE_GROUPS: readonly TradeGroup[] = ['service', 'force', 'fame', 'money'];

export interface TradeDefinition {
  group: TradeGroup;
  /** What a shift of work pays. */
  shift: CareerDelta;
  /** Chance that a shift earns a promotion. */
  promotion?: number;
  /** What the trade gives or takes every turn, at a rank and after some turns in it. */
  upkeep?: (rank: number, seasons: number) => CareerDelta;
  /** Trades where having worked in this one earns the first rank from the start. */
  opens: readonly ConquestTrade[];
  /** Closed to anyone who has served time. */
  needsCleanRecord?: true;
}

const ATHLETE_PRIME = 10;
const ATHLETE_STAGE = 6;
const ATHLETE_FADE = 2;

/** An athlete's fame starts to go after their prime, and goes faster with every stage past it. */
function athleteFade(seasons: number): CareerDelta {
  const stages = Math.ceil((seasons - ATHLETE_PRIME + 1) / ATHLETE_STAGE);
  return stages > 0 ? { renown: -ATHLETE_FADE * stages } : {};
}

export const TRADES: Record<ConquestTrade, TradeDefinition> = {
  worker: { group: 'service', shift: { funds: 8, renown: 1 }, opens: ['union'] },
  doctor: { group: 'service', shift: { funds: 7, renown: 1 }, promotion: 0.4, opens: ['teacher'] },
  teacher: {
    group: 'service',
    shift: { funds: 5, renown: 1 },
    promotion: 0.5,
    opens: ['union', 'journalist'],
  },
  military: {
    group: 'force',
    shift: { funds: 2, renown: 1 },
    promotion: 0.5,
    opens: ['police'],
    needsCleanRecord: true,
  },
  police: {
    group: 'force',
    shift: { funds: 2, renown: 2 },
    promotion: 0.5,
    opens: ['military', 'spy'],
    needsCleanRecord: true,
  },
  spy: { group: 'force', shift: { funds: 4 }, promotion: 0.4, opens: ['journalist'], needsCleanRecord: true },
  journalist: {
    group: 'fame',
    shift: { funds: 5, renown: 2, security: -2 },
    promotion: 0.4,
    opens: ['influencer'],
  },
  athlete: {
    group: 'fame',
    shift: { funds: 6, renown: 5 },
    promotion: 0.6,
    upkeep: (_rank, seasons) => athleteFade(seasons),
    opens: ['influencer', 'business'],
  },
  influencer: {
    group: 'fame',
    shift: { funds: 9, renown: 3 },
    promotion: 0.5,
    upkeep: () => ({ renown: -1 }),
    opens: ['journalist'],
  },
  business: {
    group: 'money',
    shift: { funds: -PATH_COSTS.business, rank: 1 },
    upkeep: (rank) => ({ funds: rank * DIVIDEND_PER_RANK }),
    opens: [],
  },
  union: { group: 'money', shift: { funds: 4, renown: 2 }, promotion: 0.5, opens: [] },
  criminal: {
    group: 'money',
    shift: { funds: 18, renown: 2, heat: 15 },
    promotion: 0.4,
    opens: ['business'],
  },
};
