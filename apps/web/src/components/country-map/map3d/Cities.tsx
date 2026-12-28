import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { neighbourCitySpots } from './campaign.js';
import type { CitySpot } from './campaign.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, cityRank } from './placeRanks.js';

const LABEL_OFFSET = [0, -0.02, 0.09] as const;

export function CityNames({ spots }: { spots: readonly CitySpot[] }) {
  const { i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  return spots.map(({ name, en, position, size, capital }) => (
    <group key={name} position={position}>
      <PlaceLabel
        position={LABEL_OFFSET}
        name={(english && en) || name}
        kind={capital ? 'capital' : 'city'}
        drop={CITY_NAME_DROP}
        {...cityRank(size, capital)}
      />
    </group>
  ));
}

/** The names of the cities of the other South American countries. Argentine ones ride on their province. */
export function NeighbourNames() {
  const spots = useMemo(() => neighbourCitySpots(), []);
  return <CityNames spots={spots} />;
}
