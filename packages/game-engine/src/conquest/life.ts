import { MAX_PATH_RANK } from './constants.js';
import { shiftCareer } from './paths.js';
import type { Untimed } from './politics/state.js';
import type { ConquestActionError } from './rules.js';
import { existsBy } from './scenarios.js';
import { TRADES } from './trades.js';
import type { ConquestLife, ConquestState, ConquestTrade, LifeLogEntry, TradeChapter } from './types.js';

/** An endless life keeps its latest chapters; saves with more are refused. */
export const MAX_CHAPTERS = 40;
/** Turns a new trade ties the player down before they can leave it. */
export const TRADE_COOLDOWN = 5;
/** Leaving a trade costs the retraining, and part of the name made in it. */
export const TRADE_CHANGE = { funds: 10, renownPerRank: 2 } as const;

const NEW_LIFE: ConquestLife = {
  chapters: [],
  changeReadyAt: 0,
  signatureReadyAt: 0,
  classrooms: {},
  strike: null,
  convicted: false,
};

/** Opens the life story of a new game, and starts it from the current trade in older saves. */
export function withLifeDefaults(state: ConquestState): ConquestState {
  const { path, rank } = state.player;
  const chapters: TradeChapter[] = path === 'none' ? [] : [{ trade: path, from: 1, to: null, rank }];
  return { ...state, life: { ...NEW_LIFE, chapters, ...state.life } };
}

export function updateLife(state: ConquestState, update: Partial<ConquestLife>): ConquestState {
  return state.life ? { ...state, life: { ...state.life, ...update } } : state;
}

export function logLife(state: ConquestState, entry: Untimed<LifeLogEntry>): ConquestState {
  return { ...state, log: [...state.log, { turn: state.turn, ...entry } as LifeLogEntry] };
}

/** Turns the player has spent in the current trade. */
export function seasonsInTrade({ life, turn }: ConquestState): number {
  const current = life?.chapters.at(-1);
  return current && current.to === null ? turn - current.from : 0;
}

/** The chapters so far, with the highest rank of the open one up to date. */
function currentChapters({ life, player }: ConquestState): TradeChapter[] {
  return (life?.chapters ?? []).map((chapter) =>
    chapter.to === null ? { ...chapter, rank: Math.max(chapter.rank, player.rank) } : chapter,
  );
}

export interface LifeChapter {
  trade: ConquestTrade;
  from: number;
  to: number;
  /** Highest rank reached. */
  rank: number;
  isCurrent: boolean;
}

/** Every trade the player has lived from, oldest first. */
export function lifeHistory(state: ConquestState): LifeChapter[] {
  return currentChapters(state).map(({ to, ...chapter }) => ({
    ...chapter,
    to: to ?? state.turn,
    isCurrent: to === null,
  }));
}

/** Rank a trade starts at: half of what was reached in it before, or one from a related trade. */
export function startingRank(state: ConquestState, trade: ConquestTrade): number {
  const chapters = currentChapters(state);
  const before = chapters.filter((chapter) => chapter.trade === trade).map(({ rank }) => rank);
  const related = chapters.some((chapter) => TRADES[chapter.trade].opens.includes(trade));
  return Math.max(related ? 1 : 0, Math.floor(Math.max(0, ...before) / 2));
}

/** What changing trade takes from the player now; nothing for a first trade. */
export function tradeChangeCost({ player }: ConquestState): { funds: number; renown: number } {
  if (player.path === 'none') return { funds: 0, renown: 0 };
  return { funds: TRADE_CHANGE.funds, renown: player.rank * TRADE_CHANGE.renownPerRank };
}

/** Before it nobody lived off their followers. */
const FIRST_INFLUENCER = 2006;

/** Whether a trade can be made a living of when the game takes place. */
export const isTradeOfTheTime = (state: ConquestState, trade: ConquestTrade): boolean =>
  trade !== 'influencer' || existsBy(state, FIRST_INFLUENCER);

export function changeTradeError(state: ConquestState, trade: ConquestTrade): ConquestActionError | null {
  const { player, life = NEW_LIFE, turn } = state;
  if (!Object.hasOwn(TRADES, trade) || !isTradeOfTheTime(state, trade)) return 'bad_path';
  if (trade === player.path) return 'same_path';
  if (life.convicted && TRADES[trade].needsCleanRecord) return 'has_record';
  if (life.strike) return 'strike_running';
  if (turn < life.changeReadyAt) return 'path_cooldown';
  return player.funds < tradeChangeCost(state).funds ? 'needs_funds' : null;
}

/** Closes one chapter of the player's life and opens the next. */
export function changeTrade(state: ConquestState, trade: ConquestTrade): ConquestState {
  const { turn } = state;
  const { funds, renown } = tradeChangeCost(state);
  const rank = startingRank(state, trade);
  const past = currentChapters(state).map((chapter) => ({ ...chapter, to: chapter.to ?? turn }));
  const paid = shiftCareer(state.player, { funds: -funds, renown: -renown });
  const changed = updateLife(
    { ...state, player: { ...paid, path: trade, rank } },
    {
      chapters: [...past.slice(1 - MAX_CHAPTERS), { trade, from: turn, to: null, rank }],
      changeReadyAt: turn + TRADE_COOLDOWN,
      signatureReadyAt: 0,
    },
  );
  return logLife(changed, { kind: 'trade', trade });
}

/** Keeps the highest rank of the current trade even if it is lost later. */
export function recordRank(state: ConquestState): ConquestState {
  const current = state.life?.chapters.at(-1);
  if (!current || current.rank >= state.player.rank) return state;
  return updateLife(state, { chapters: currentChapters(state) });
}

/** A sentence served stays on the record and closes the armed and secret services for good. */
export function convict(state: ConquestState): ConquestState {
  return updateLife(state, { convicted: true });
}

export const isRank = (value: unknown) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_PATH_RANK;
