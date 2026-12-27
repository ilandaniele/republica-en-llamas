import { clamp } from '../utils.js';
import { withProvince } from './support.js';
import type {
  ConquestEventChoice,
  ConquestPath,
  ConquestState,
  ConquestTrade,
  PendingConquestEvent,
} from './types.js';

export interface ConquestCard {
  id: string;
  weight: (state: ConquestState) => number;
  /** Who it can happen to; anyone when missing. */
  fits?: (state: ConquestState) => boolean;
  target: (state: ConquestState, rng: () => number) => string | null;
  onDraw?: (
    state: ConquestState,
    province: string,
    rng: () => number,
  ) => [ConquestState, PendingConquestEvent['outcome']];
  choices: readonly [ConquestEventChoice, ConquestEventChoice];
  /** What an answer does beyond its listed effects. */
  onResolve?: (state: ConquestState, choice: 0 | 1) => ConquestState;
}

export function pick<T>(items: readonly T[], rng: () => number): T | null {
  return items.length ? items[Math.floor(rng() * items.length)]! : null;
}

export function stateProvinces(
  state: ConquestState,
  filter: (unrest: number, id: string) => boolean,
): string[] {
  return Object.values(state.provinces)
    .filter((p) => p.force === 'state' && filter(p.unrest, p.id))
    .map((p) => p.id);
}

/** Renown from which the press, businessmen and strangers seek out someone without an office. */
export const KNOWN_RENOWN = 15;

export const isKnown = ({ player }: ConquestState): boolean =>
  player.office !== 'civilian' || player.status === 'resistance' || player.renown >= KNOWN_RENOWN;

export const inTrade = ({ player }: ConquestState, trades: readonly ConquestPath[], minRank = 0) =>
  trades.includes(player.path) && player.rank >= minRank;

export function raiseUnrest(amount: number): NonNullable<ConquestCard['onDraw']> {
  return (state, province) => [
    withProvince(state, province, (p) => ({ unrest: clamp(p.unrest + amount, 0, 100) })),
    undefined,
  ];
}

const TRADE_CARD_WEIGHT = 1.2;

type TradeCard = Pick<ConquestCard, 'id' | 'choices' | 'onDraw'> & { minRank?: number };

/** Cards only one trade is dealt, in the player's home province. */
export function cardsFor(trade: ConquestTrade, cards: readonly TradeCard[]): ConquestCard[] {
  return cards.map(({ minRank = 0, ...card }) => ({
    ...card,
    weight: (state) => (inTrade(state, [trade], minRank) ? TRADE_CARD_WEIGHT : 0),
    target: (state) => state.player.home,
  }));
}
