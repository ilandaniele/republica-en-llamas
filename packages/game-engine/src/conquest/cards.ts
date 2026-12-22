import { clamp } from '../utils.js';
import { withProvince } from './support.js';
import type { ConquestEventChoice, ConquestPath, ConquestState, PendingConquestEvent } from './types.js';

export interface ConquestCard {
  id: string;
  weight: (state: ConquestState) => number;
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

export const inTrade = ({ player }: ConquestState, trades: readonly ConquestPath[], minRank = 0) =>
  trades.includes(player.path) && player.rank >= minRank;

export function raiseUnrest(amount: number): NonNullable<ConquestCard['onDraw']> {
  return (state, province) => [
    withProvince(state, province, (p) => ({ unrest: clamp(p.unrest + amount, 0, 100) })),
    undefined,
  ];
}
