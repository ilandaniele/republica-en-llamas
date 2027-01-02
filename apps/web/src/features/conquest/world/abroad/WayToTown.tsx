import { useTranslation } from 'react-i18next';
import { FOREIGN_CITIES, foreignCityAt, nationHere } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { showOnMap } from '../worldStore.js';

/** Out of the country but far from its city: the way to where there is something to do. */
export function WayToTown({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const city = FOREIGN_CITIES.find(({ nation }) => nation === nationHere(game));
  if (!city || foreignCityAt(game.world!.hero.cell)) return null;
  return (
    <>
      <p className="deck-hint">{t('conquest.abroad.toCity', { city: city.name })}</p>
      <button
        type="button"
        className="conquest-button"
        onClick={() => showOnMap('hero', city.cell, city.cell)}
      >
        <Icon name="walk" />
        {t('conquest.abroad.goCity', { city: city.name })}
      </button>
    </>
  );
}
