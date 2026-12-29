import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_PROVINCE_IDS,
  capitalCell,
  cellDistance,
  commandsUnit,
  provinceOf,
  raisableTypes,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { useConquestStore } from '../../conquestStore.js';
import { visibleUnits } from '../map/useWorldMap.js';
import { Recruitment } from './Recruitment.js';
import { UnitCommands } from './UnitCommands.js';
import { UnitTile } from './UnitTile.js';
import '../orders.css';
import './forces.css';

const idsOf = (units: readonly FieldUnit[]) => new Set(units.map(({ id }) => id));

/** The player's units, as pieces to pick, with the orders of the chosen one. */
function Units({ game, canRecruit }: { game: ConquestState; canRecruit: boolean }) {
  const { t } = useTranslation();
  const visible = visibleUnits(game);
  const units = visible.filter((unit) => commandsUnit(game, unit));
  const enemies = visible.filter((unit) => !commandsUnit(game, unit));
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [known] = useState(() => idsOf(units));
  const chosen = units.find(({ id }) => id === chosenId) ?? units[0];
  return (
    <section className="forces-units" aria-labelledby="forces-yours">
      <h3 id="forces-yours">{t('conquest.world.ui.yourUnits')}</h3>
      {chosen ? (
        <>
          <ul className="forces-tiles">
            {units.map((unit) => (
              <UnitTile
                key={unit.id}
                game={game}
                unit={unit}
                isChosen={unit === chosen}
                isNew={!known.has(unit.id)}
                onChoose={setChosenId}
              />
            ))}
          </ul>
          <UnitCommands key={chosen.id} game={game} unit={chosen} enemies={enemies} />
        </>
      ) : (
        <p className="forces-empty">{t(`conquest.world.ui.${canRecruit ? 'noUnits' : 'noCommand'}`)}</p>
      )}
    </section>
  );
}

/** Where units can be raised: first the province being looked at, then the nearest to the player. */
function recruitingGrounds(game: ConquestState, wanted: string | null): string[] {
  const { cell } = game.world!.hero;
  const distance = (id: string) => {
    if (id === wanted) return -2;
    return id === provinceOf(cell) ? -1 : cellDistance(cell, capitalCell(id));
  };
  return CONQUEST_PROVINCE_IDS.filter((id) => raisableTypes(game, id).length > 0).sort(
    (a, b) => distance(a) - distance(b),
  );
}

/** Every unit under the player's orders and, beside them, where new ones come from. */
export function ForcesPanel({ game }: { game: ConquestState }) {
  const selected = useConquestStore((s) => s.selected);
  const provinces = recruitingGrounds(game, selected);
  const canRecruit = provinces.length > 0;
  return (
    <div className="forces-panel world-orders" data-recruits={canRecruit}>
      <Units game={game} canRecruit={canRecruit} />
      {canRecruit && <Recruitment game={game} provinces={provinces} />}
    </div>
  );
}

export default ForcesPanel;
