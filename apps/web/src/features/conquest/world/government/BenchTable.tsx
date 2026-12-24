import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { isStriped, partyColor } from '../../../../components/country-map/palette.js';
import { partyName } from '../../labels.js';
import { currentChamber, seatedBenches, votedBenches } from './votes.js';
import type { SeatVote } from './votes.js';

const VOTES: readonly SeatVote[] = ['yes', 'no', 'away'];

/** The same chamber in numbers, party by party. */
export function BenchTable({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { vote } = game.world!;
  const benches = vote ? votedBenches(vote) : seatedBenches(game, currentChamber(game));
  const columns = vote ? VOTES : VOTES.slice(0, 1);
  return (
    <table className="gov-benches">
      <caption className="sr-only">{t('conquest.world.government.byParty')}</caption>
      <thead>
        <tr>
          <th scope="col">{t('conquest.world.government.party')}</th>
          {columns.map((column) => (
            <th key={column} scope="col">
              {vote && <span className="gov-key" data-vote={column} aria-hidden="true" />}
              {t(`conquest.world.government.${vote ? column : 'seats'}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {benches.map((bench) => (
          <tr key={bench.party}>
            <th scope="row">
              <span
                className="gov-swatch"
                data-striped={isStriped(bench.party, game)}
                style={{ '--party': partyColor(bench.party, game) } as CSSProperties}
                aria-hidden="true"
              />
              {partyName(t, bench.party, game)}
            </th>
            {columns.map((column) => (
              <td key={column}>{bench[column]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
