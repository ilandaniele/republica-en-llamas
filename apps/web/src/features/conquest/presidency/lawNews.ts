import { getCard } from '@republica/game-engine';
import type { LawLogEntry } from '@republica/game-engine';
import type { Translate } from '../labels.js';

/** One line of news about a bill, with the votes that decided it. */
export function lawNewsText(t: Translate, entry: LawLogEntry): string {
  const { turn, cardId, status, yes, no, consulta } = entry;
  const ending = consulta === undefined ? status : consulta ? 'consultaWon' : 'consultaLost';
  return t(`conquest.log.law.${ending}`, { turn, yes, no, law: t(getCard(cardId).titleKey) });
}
