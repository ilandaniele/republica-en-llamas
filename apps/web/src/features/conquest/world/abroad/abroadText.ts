import { felt } from '@republica/game-engine';
import type { AbroadShift, ConquestState } from '@republica/game-engine';
import { signed } from '../../labels.js';
import type { Translate } from '../../labels.js';
import { nationName } from '../worldLabels.js';

const SHIFTS = ['fame', 'militancy', 'attention'] as const;

/** What an act or an answer does to the player's name in a country, as they would feel it. */
export function abroadChips(t: Translate, game: ConquestState, nation: string, shift: AbroadShift): string[] {
  const change = felt(game, nation, shift);
  return SHIFTS.filter((kind) => change[kind]).map((kind) =>
    t(`conquest.abroad.${kind}Change`, { nation: nationName(nation), change: signed(change[kind]!) }),
  );
}
