import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { lacksTech, raisableTypes, raiseCost } from '@republica/game-engine';
import type { ConquestState, FieldUnitType } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { provinceName } from '../../labels.js';
import { RecruitOffer } from './RecruitOffer.js';
import './recruit.css';

function RecruitTile({
  game,
  type,
  isChosen,
  onChoose,
}: {
  game: ConquestState;
  type: FieldUnitType;
  isChosen: boolean;
  onChoose: (type: FieldUnitType) => void;
}) {
  const { t } = useTranslation();
  const cost = raiseCost(game, type);
  const isLocked = lacksTech(game, type);
  const price = t(`conquest.world.forces.${isLocked ? 'locked' : 'price'}`, { cost });
  return (
    <li>
      <button
        type="button"
        className="forces-recruit"
        data-locked={isLocked}
        data-short={game.player.funds < cost}
        aria-pressed={isChosen}
        aria-label={`${t(`conquest.world.unit.${type}`)}. ${price}`}
        onClick={() => onChoose(type)}
      >
        <UnitIcon kind={type} size={30} />
        <span className="forces-price">
          <Icon name={isLocked ? 'lock' : 'coins'} />
          {!isLocked && cost}
        </span>
      </button>
    </li>
  );
}

/** What can be raised in each province: pick a piece, see what it is worth and pay for it. */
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
  const [wantedPlace, setWantedPlace] = useState(start);
  const [wantedType, setWantedType] = useState<FieldUnitType | null>(null);
  const province = provinces.includes(wantedPlace) ? wantedPlace : start;
  const types = raisableTypes(game, province);
  const chosen = types.find((type) => type === wantedType) ?? types[0]!;
  return (
    <section className="forces-recruitment" aria-labelledby="forces-recruit">
      <div className="forces-recruit-bar">
        <h3 id="forces-recruit">{t('conquest.world.ui.recruit')}</h3>
        <label className="conquest-field">
          <span className="sr-only">{t('conquest.world.ui.recruitIn')}</span>
          <select value={province} onChange={(event) => setWantedPlace(event.target.value)}>
            {provinces.map((id) => (
              <option key={id} value={id}>
                {provinceName(id)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="forces-recruits">
        {types.map((type) => (
          <RecruitTile
            key={type}
            game={game}
            type={type}
            isChosen={type === chosen}
            onChoose={setWantedType}
          />
        ))}
      </ul>
      <RecruitOffer game={game} type={chosen} province={province} />
    </section>
  );
}
