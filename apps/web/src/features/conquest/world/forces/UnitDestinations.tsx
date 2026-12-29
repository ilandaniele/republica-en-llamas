import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { attackOdds } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { unitName } from '../unitNames.js';
import { PlaceList } from '../PlaceList.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { marchOptions } from './marchOptions.js';

/** The way to order a unit without touching the map: its nearest enemies and places, one tap each. */
export function UnitDestinations({
  game,
  unit,
  enemies,
}: {
  game: ConquestState;
  unit: FieldUnit;
  enemies: readonly FieldUnit[];
}) {
  const { t } = useTranslation();
  const { targets, stops } = useMemo(() => marchOptions(game, unit, enemies), [game, unit, enemies]);
  const fights = targets.map(({ cell, at, turns }) => {
    const odds = attackOdds(game, unit, cell);
    const enemy = enemies.find((other) => other.cell === cell);
    const place = cellName(t, at);
    const fight = odds && t('conquest.world.ui.odds', { dealt: odds.dealt, taken: odds.taken });
    return {
      cell,
      turns,
      name: t('conquest.world.ui.attackAt', { place: enemy ? unitName(t, game, enemy) : place }),
      detail: [enemy && place, fight].filter(Boolean).join('. '),
    };
  });
  const places = stops.map(({ cell, at, turns }) => ({ cell, turns, name: cellName(t, at) }));
  const go = (cell: number) => showOnMap(unit.id, cell, cell);
  if (!fights.length && !places.length)
    return <p className="forces-empty">{t('conquest.world.error.no_way')}</p>;
  return (
    <>
      {fights.length > 0 && (
        <div className="forces-fights">
          <PlaceList places={fights} onPick={go} />
        </div>
      )}
      {places.length > 0 && (
        <div className="forces-stops">
          <PlaceList places={places} onPick={go} />
        </div>
      )}
    </>
  );
}
