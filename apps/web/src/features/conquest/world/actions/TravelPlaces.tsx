import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { PlaceList } from '../PlaceList.js';
import { nearestAbroad } from '../abroad/nearestAbroad.js';
import { destinations } from '../self/destinations.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';

const SUGGESTED = 6;

/** The nearest places worth a trip and how long each takes; any other one is picked on the map. */
export function TravelPlaces({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const places = useMemo(
    () =>
      destinations(game)
        .sort((a, b) => a.turns - b.turns)
        .slice(0, SUGGESTED),
    [game],
  );
  const abroad = useMemo(() => nearestAbroad(game), [game]);
  return (
    <>
      <p className="deck-hint">{t('conquest.world.ui.heroHint')}</p>
      <PlaceList
        onPick={(target) => showOnMap('hero', target, target)}
        places={[
          ...places.map(({ kind, cell, turns }) => ({
            cell,
            turns,
            name: cellName(t, cell),
            detail: t(`conquest.world.placeKind.${kind}`),
          })),
          ...abroad.map(({ cell, turns }) => ({
            cell,
            turns,
            name: cellName(t, cell),
            detail: t('conquest.abroad.otherCountry'),
          })),
        ]}
      />
    </>
  );
}
