import { useTranslation } from 'react-i18next';
import { canHeroGo, holdsPresidency, livesAbroad, tiesWith } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import type { MapPiece, MapTown } from '../../../../components/country-map/world/mapWorld.js';
import { PlaceHead } from '../map/PlaceHead.js';
import { TownGuests } from '../map/TownGuests.js';
import { signed } from '../../labels.js';
import { nationName } from '../worldLabels.js';
import { showOnMap, useWorldStore } from '../worldStore.js';
import { ClosedBorder, LifeFacts } from './LifeFacts.js';

/** The city of another country: who the player is there, whether they can go and the way. */
export function ForeignTownCard({
  game,
  town,
  nation,
  pieces,
}: {
  game: ConquestState;
  town: MapTown;
  nation: string;
  pieces: readonly MapPiece[];
}) {
  const { t } = useTranslation();
  const visitTown = useWorldStore((s) => s.visitTown);
  const visitNation = useWorldStore((s) => s.visitNation);
  const { hero, cards } = game.world!;
  const isKnown = livesAbroad(game).some(([id]) => id === nation);
  const canGo = hero.cell !== town.cell && !cards.length && !game.isOver && canHeroGo(game, town.cell);
  const hint = holdsPresidency(game) ? 'presidentHint' : 'unknown';
  return (
    <>
      <PlaceHead
        icon="globe"
        name={town.name}
        detail={nationName(nation)}
        closeLabel={t('conquest.play.town.close')}
        onClose={() => visitTown(null)}
      />
      <p>
        {t('conquest.world.nations.relationShort')}:{' '}
        <strong>{signed(tiesWith(game, nation).relation)}</strong>
      </p>
      {isKnown && <LifeFacts game={game} nation={nation} />}
      {(!isKnown || holdsPresidency(game)) && <p className="piece-hint">{t(`conquest.abroad.${hint}`)}</p>}
      <ClosedBorder game={game} nation={nation} />
      <TownGuests pieces={pieces.filter((piece) => piece.cell === town.cell)} />
      <div className="town-buttons">
        <button type="button" className="conquest-button" onClick={() => visitNation(nation)}>
          {t('conquest.abroad.dossier')}
        </button>
        {canGo && (
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => showOnMap('hero', town.cell, town.cell)}
          >
            {t('conquest.play.town.go')}
          </button>
        )}
      </div>
    </>
  );
}
