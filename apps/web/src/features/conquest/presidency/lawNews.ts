import { getCard } from '@republica/game-engine';
import type { LawLogEntry } from '@republica/game-engine';
import type { Translate } from '../labels.js';

/** One line of news about a bill, with the votes that decided it. */
export function lawNewsText(t: Translate, { turn, cardId, status, yes, no }: LawLogEntry): string {
  return t(`conquest.log.law.${status}`, { turn, yes, no, law: t(getCard(cardId).titleKey) });
}
