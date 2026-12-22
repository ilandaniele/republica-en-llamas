import { clamp } from '../utils.js';
import { PATH_COSTS } from './constants.js';
import { shiftNation } from './economy.js';
import { shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import type { CapitalMove, ConquestPlayer, ConquestState, NationalEffect } from './types.js';

/** Business rank from which one fortune moves the national economy. */
export const CAPITAL_RANK = 3;
const RENOWN_SWING = { inject: 3, withdraw: -5 } as const;
/** Funds an injection costs, and a sale pays, for an average fortune. */
const INJECTION_STAKE = 40;
const SALE_PRICE = 25;
const AVERAGE_FORTUNE = 150;

const NATIONAL_EFFECT: Record<CapitalMove, NationalEffect> = {
  inject: { inflation: -3, dollar: -6, unemployment: -1 },
  withdraw: { inflation: 4, dollar: 8, unemployment: 1 },
};

/** The fortune behind a move, cash plus the business itself, against an average one: 0.5 to 3. */
function capitalScale({ funds, rank }: ConquestPlayer): number {
  return clamp((funds + rank * PATH_COSTS.business) / AVERAGE_FORTUNE, 0.5, 3);
}

/** What moving capital does for this player: funds in or out and the push on the economy. */
export function capitalMove(
  player: ConquestPlayer,
  move: CapitalMove,
): { funds: number; renown: number; nation: NationalEffect } {
  const scale = capitalScale(player);
  const nation = Object.fromEntries(
    Object.entries(NATIONAL_EFFECT[move]).map(([key, value]) => [key, Math.round(value * scale * 10) / 10]),
  );
  return {
    funds: move === 'inject' ? -Math.round(INJECTION_STAKE * scale) : SALE_PRICE,
    renown: RENOWN_SWING[move],
    nation,
  };
}

export function capitalError(state: ConquestState, move: CapitalMove): ConquestActionError | null {
  const { path, rank, funds } = state.player;
  if (path !== 'business' || !state.economy) return 'needs_path';
  if (rank < CAPITAL_RANK) return 'needs_rank';
  return funds + capitalMove(state.player, move).funds < 0 ? 'needs_funds' : null;
}

/** Injects money into the country, or sells a rank of the business and takes the dollars abroad. */
export function applyCapital(state: ConquestState, move: CapitalMove): ConquestState {
  const { funds, renown, nation } = capitalMove(state.player, move);
  const rank = move === 'withdraw' ? -1 : 0;
  const moved = shiftNation({ ...state, player: shiftCareer(state.player, { funds, renown, rank }) }, nation);
  return { ...moved, log: [...moved.log, { turn: state.turn, kind: 'capital', move }] };
}
