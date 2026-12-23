import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { neighbourCitySpots } from './campaign.js';
import type { CitySpot } from './campaign.js';
import { Crowd } from './Crowd.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, cityRank } from './placeRanks.js';
import { citySite, townNear } from './settlements.js';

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

/** The cities of the other South American countries. Argentine ones ride on their province. */
export function Cities() {
  const spots = useMemo(() => neighbourCitySpots(), []);
  const sites = useMemo(() => spots.map(citySite), [spots]);
  return (
    <>
      <Crowd sites={sites} nearDistance={townNear()} />
      <CityNames spots={spots} />
    </>
  );
}
