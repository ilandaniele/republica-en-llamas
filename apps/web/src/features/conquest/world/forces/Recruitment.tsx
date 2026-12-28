import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UNIT_PROFILES,
  argentineUnits,
  columnError,
  isColumnType,
  lacksTech,
  leadsResistance,
  raisableTypes,
  raiseCost,
} from '@republica/game-engine';
import type { ConquestState, FieldUnitType } from '@republica/game-engine';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { provinceName } from '../../labels.js';
import { OrderButton } from '../OrderButton.js';

const TRAITS = ['attack', 'defense', 'moves', 'range'] as const;
const traitKey = (trait: (typeof TRAITS)[number]) => (trait === 'attack' ? 'attackPower' : trait);

function Recruit({ game, type, province }: { game: ConquestState; type: FieldUnitType; province: string }) {
  const { t } = useTranslation();
  const profile = UNIT_PROFILES[type];
  const isLocked = lacksTech(game, type);
  const gear = leadsResistance(game) ? undefined : argentineUnits(type)[0]?.gear;
  const canForm = isColumnType(type) && columnError(game, type, province) !== 'no_command';
  return (
    <li className="forces-recruit" data-locked={isLocked}>
      <span className="forces-icon">
        <UnitIcon kind={type} size={30} />
      </span>
      <div>
        <h4>{t(`conquest.world.unit.${type}`)}</h4>
        <p>{t(`conquest.world.unitHint.${type}`)}</p>
        {gear && <p>{t('conquest.world.ui.kit', { gear })}</p>}
      </div>
      <dl>
        {TRAITS.map((trait) => (
          <div key={trait}>
            <dt>{t(`conquest.world.ui.${traitKey(trait)}`)}</dt>
            <dd>{profile[trait]}</dd>
          </div>
        ))}
      </dl>
      <div className="forces-recruit-orders">
        {isLocked ? (
          <p>{t('conquest.world.ui.lockedBy', { tech: t(`conquest.world.tech.${profile.tech}`) })}</p>
        ) : (
          <OrderButton
            game={game}
            action={{ type: 'raise_unit', unit: type, province }}
            cost={raiseCost(game, type)}
          >
            {t('conquest.world.ui.raise')}
          </OrderButton>
        )}
        {canForm && (
          <OrderButton game={game} action={{ type: 'form_column', unit: type, province }}>
            {t('conquest.world.ui.formColumn')}
          </OrderButton>
        )}
      </div>
    </li>
  );
}

/** What can be raised in each province, what it is good at and what it costs. */
export function Recruitment({
  game,
  provinces,
  start,
}: {
  game: ConquestState;
  provinces: readonly string[];
  start: string;
}) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState(start);
  const province = provinces.includes(chosen) ? chosen : start;
  return (
    <section aria-labelledby="forces-recruit">
      <div className="forces-recruit-bar">
        <h3 id="forces-recruit">{t('conquest.world.ui.recruit')}</h3>
        <label className="conquest-field conquest-field-inline">
          <span>{t('conquest.world.ui.recruitIn')}</span>
          <select value={province} onChange={(event) => setChosen(event.target.value)}>
            {provinces.map((id) => (
              <option key={id} value={id}>
                {provinceName(id)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="forces-recruits">
        {raisableTypes(game, province).map((type) => (
          <Recruit key={type} game={game} type={type} province={province} />
        ))}
      </ul>
    </section>
  );
}
