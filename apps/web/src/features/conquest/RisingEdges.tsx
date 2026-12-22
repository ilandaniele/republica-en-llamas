import { useTranslation } from 'react-i18next';
import { risingEdge, risingNeighbours } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { provinceName, signed } from './labels.js';

/** What helps or hurts the first battle right now, and which neighbours would rise too. */
export function RisingEdges({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { unrest, militancy, renown } = risingEdge(game);
  const neighbours = risingNeighbours(game).map(provinceName);
  return (
    <p>
      {t('conquest.uprising.edge', {
        unrest: signed(unrest),
        militancy: signed(militancy),
        renown: signed(renown),
      })}
      <br />
      {neighbours.length
        ? t('conquest.uprising.neighbours', { provinces: neighbours.join(', ') })
        : t('conquest.uprising.alone')}
    </p>
  );
}
