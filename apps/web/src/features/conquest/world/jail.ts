import { jailOf, turnsInside } from '@republica/game-engine';
import type { ConquestState, JailShift } from '@republica/game-engine';
import { signed } from '../labels.js';
import type { Translate } from '../labels.js';

/** What an answer or an order does to a sentence. */
export const jailChips = (t: Translate, { turns, respect }: JailShift): string[] => [
  ...(turns ? [t('conquest.world.jail.turnsChange', { change: signed(turns) })] : []),
  ...(respect ? [t('conquest.world.jail.respectChange', { change: signed(respect) })] : []),
];

/** How long is left inside; null for somebody free. */
export const sentenceText = (t: Translate, game: ConquestState): string | null =>
  jailOf(game) ? t('conquest.world.jail.sentence', { count: turnsInside(game) }) : null;
