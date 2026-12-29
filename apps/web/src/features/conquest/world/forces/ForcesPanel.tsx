import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONQUEST_PROVINCE_IDS, commandsUnit, provinceOf, raisableTypes } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { visibleUnits } from '../map/useWorldMap.js';
import { Recruitment } from './Recruitment.js';
import { UnitCommands } from './UnitCommands.js';
import { UnitTile } from './UnitTile.js';
import '../orders.css';
import './forces.css';

const idsOf = (units: readonly FieldUnit[]) => new Set(units.map(({ id }) => id));

/** The player's units and the enemies in sight, as pieces to pick, with the orders of the chosen one. */
function Units({ game, canRecruit }: { game: ConquestState; canRecruit: boolean }) {
  const { t } = useTranslation();
  const units = visibleUnits(game);
  const enemies = units.filter((unit) => !commandsUnit(game, unit));
  const groups = [
    {
      name: t('conquest.world.ui.yourUnits'),
      units: units.filter((unit) => commandsUnit(game, unit)),
      empty: t(`conquest.world.ui.${canRecruit ? 'noUnits' : 'noCommand'}`),
    },
    { name: t('conquest.world.ui.otherUnits'), units: enemies, empty: t('conquest.world.ui.noOthers') },
  ];
  const [open, setOpen] = useState(0);
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [known, setKnown] = useState(() => idsOf(units));
  const shown = groups[open]!;
  const chosen = shown.units.find(({ id }) => id === chosenId) ?? shown.units[0];
  const show = (index: number) => {
    setOpen(index);
    setKnown(idsOf(units));
  };
  return (
    <section className="forces-units" aria-label={shown.name}>
      <div className="forces-switch" role="group" aria-label={t('conquest.world.forces.show')}>
        {groups.map(({ name, units: { length } }, index) => (
          <button key={name} type="button" aria-pressed={index === open} onClick={() => show(index)}>
            {name} <strong>{length}</strong>
          </button>
        ))}
      </div>
      {chosen ? (
        <>
          <ul className="forces-tiles">
            {shown.units.map((unit) => (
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
        <p className="forces-empty">{shown.empty}</p>
      )}
    </section>
  );
}

/** Every unit under the player's orders and, beside them, where new ones come from. */
export function ForcesPanel({ game }: { game: ConquestState }) {
  const provinces = CONQUEST_PROVINCE_IDS.filter((id) => raisableTypes(game, id).length > 0);
  const near = provinceOf(game.world!.hero.cell);
  const start = provinces.find((id) => id === near) ?? provinces[0];
  return (
    <div className="forces-panel world-orders" data-recruits={!!start}>
      <Units game={game} canRecruit={!!start} />
      {start && <Recruitment game={game} provinces={provinces} start={start} />}
    </div>
  );
}

export default ForcesPanel;
