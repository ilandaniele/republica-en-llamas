import { flashpointsOf } from '@republica/game-engine';
import type { ConquestLogEntry, ConquestState, Flashpoint } from '@republica/game-engine';

const HOME_NEWS = 8;

/** The press photo of a trouble abroad; each kind has its own. */
export const pressPhoto = (kind: Flashpoint['kind']): string => `/press/${kind}.webp`;

type WorldEntry = Extract<ConquestLogEntry, { kind: 'world' }>;

const isFlash = (entry: ConquestLogEntry): entry is WorldEntry =>
  entry.kind === 'world' && entry.news.startsWith('flash_');

/** Open troubles abroad, the worst and latest first. */
export const openTroubles = (game: ConquestState): Flashpoint[] =>
  [...flashpointsOf(game)].sort((a, b) => b.stage - a.stage || b.since - a.since);

/** What happened in the country, the latest first. */
export const homeNews = ({ log }: ConquestState): ConquestLogEntry[] =>
  log
    .filter((entry) => !isFlash(entry))
    .slice(-HOME_NEWS)
    .reverse();

/** Troubles abroad that ended, the latest first. */
export const settledNews = ({ log }: ConquestState): ConquestLogEntry[] =>
  log
    .filter((entry) => isFlash(entry) && entry.news === 'flash_over')
    .slice(-3)
    .reverse();

/** Whether the paper of this turn brings something from abroad. */
export const hasFreshNews = ({ log, turn }: ConquestState): boolean =>
  log.some((entry) => isFlash(entry) && entry.turn === turn);
