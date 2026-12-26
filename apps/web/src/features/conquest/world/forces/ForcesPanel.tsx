import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_PROVINCE_IDS,
  MAX_STRENGTH,
  commandsUnit,
  garrisonable,
  provinceOf,
  raisableTypes,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { visibleUnits } from '../map/useWorldMap.js';
import { OrderButton } from '../OrderButton.js';
import { unitKit, unitName } from '../unitNames.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { Recruitment } from './Recruitment.js';
import { UnitDestinations } from './UnitDestinations.js';
import './forces.css';

function UnitRow({ game, unit, enemies }: { game: ConquestState; unit: FieldUnit; enemies: FieldUnit[] }) {
  const { t } = useTranslation();
  const [isLeaving, setIsLeaving] = useState(false);
  const [isMarching, setIsMarching] = useState(false);
  const isYours = commandsUnit(game, unit);
  const place = cellName(t, unit.cell);
  const kit = unitKit(t, unit);
  return (
    <li className="forces-unit" data-side={unit.side}>
      <span className="forces-icon">
        <UnitIcon kind={unit.type} size={26} />
      </span>
      <p>
        <strong>{unitName(t, game, unit)}</strong>
        {kit && <span>{kit}</span>}
        <span>
          {unit.target === undefined
            ? place
            : t('conquest.world.ui.marching', { place, target: cellName(t, unit.target) })}
        </span>
      </p>
      <p className="forces-strength">
        {t('conquest.world.ui.strengthOf', { strength: unit.strength, max: MAX_STRENGTH })}
      </p>
      <div className="forces-unit-orders">
        <button type="button" className="conquest-button" onClick={() => showOnMap(unit.id, unit.cell)}>
          {t('conquest.world.ui.showOnMap')}
        </button>
        {isYours && (
          <button
            type="button"
            className="conquest-button"
            aria-expanded={isMarching}
            onClick={() => setIsMarching(!isMarching)}
          >
            {t('conquest.world.ui.sendTo')}
          </button>
        )}
        {isYours && garrisonable(game, unit) && (
          <OrderButton game={game} action={{ type: 'garrison_unit', unit: unit.id }}>
            {t('conquest.world.ui.garrison')}
          </OrderButton>
        )}
        {isYours &&
          (isLeaving ? (
            <OrderButton game={game} action={{ type: 'disband_unit', unit: unit.id }} tone="war">
              {t('conquest.world.ui.disbandSure')}
            </OrderButton>
          ) : (
            <button type="button" className="conquest-button" onClick={() => setIsLeaving(true)}>
              {t('conquest.world.ui.disband')}
            </button>
          ))}
      </div>
      {isMarching && (
        <div className="forces-destinations">
          <UnitDestinations game={game} unit={unit} enemies={enemies} />
        </div>
      )}
    </li>
  );
}

function UnitList({
  game,
  units,
  enemies,
  empty,
}: {
  game: ConquestState;
  units: FieldUnit[];
  enemies: FieldUnit[];
  empty: string;
}) {
  if (!units.length) return <p className="forces-empty">{empty}</p>;
  return (
    <ul className="forces-list">
      {units.map((unit) => (
        <UnitRow key={unit.id} game={game} unit={unit} enemies={enemies} />
      ))}
    </ul>
  );
}

/** Every unit under the player's orders, the enemies in sight, and where new ones come from. */
export function ForcesPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const units = visibleUnits(game);
  const yours = units.filter((unit) => commandsUnit(game, unit));
  const others = units.filter((unit) => !commandsUnit(game, unit));
  const provinces = CONQUEST_PROVINCE_IDS.filter((id) => raisableTypes(game, id).length > 0);
  const near = provinceOf(game.world!.hero.cell);
  const start = provinces.find((id) => id === near) ?? provinces[0];
  return (
    <div className="forces-panel">
      <div className="forces-columns">
        <section aria-labelledby="forces-yours">
          <h3 id="forces-yours">{t('conquest.world.ui.yourUnits')}</h3>
          <UnitList
            game={game}
            units={yours}
            enemies={others}
            empty={t(start ? 'conquest.world.ui.noUnits' : 'conquest.world.ui.noCommand')}
          />
        </section>
        <div className="forces-side">
          {start && <Recruitment game={game} provinces={provinces} start={start} />}
          <section aria-labelledby="forces-others">
            <h3 id="forces-others">{t('conquest.world.ui.otherUnits')}</h3>
            <UnitList game={game} units={others} enemies={others} empty={t('conquest.world.ui.noOthers')} />
          </section>
        </div>
      </div>
    </div>
  );
}

export default ForcesPanel;
