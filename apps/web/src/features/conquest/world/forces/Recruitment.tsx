import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { lacksTech, raisableTypes, raiseCost } from '@republica/game-engine';
import type { ConquestState, FieldUnitType } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { unitPhoto } from '../../../../components/country-map/world/unitPictures.js';
import { provinceName } from '../../labels.js';
import { useWorldStore } from '../worldStore.js';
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
        <img src={unitPhoto(type)} width={96} height={96} alt="" />
        <span className="forces-recruit-name">{t(`conquest.world.unit.${type}`)}</span>
        <span className="forces-price">
          <Icon name={isLocked ? 'lock' : 'coins'} />
          {!isLocked && cost}
        </span>
      </button>
    </li>
  );
}

/** The provinces one tap away; any other is picked on the map. */
const NEAREST = 4;

function PlaceChips({
  provinces,
  chosen,
  onChoose,
}: {
  provinces: readonly string[];
  chosen: string;
  onChoose: (province: string) => void;
}) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  return (
    <div className="forces-places" role="group" aria-label={t('conquest.world.forces.where')}>
      {provinces.slice(0, NEAREST).map((id) => (
        <button key={id} type="button" aria-pressed={id === chosen} onClick={() => onChoose(id)}>
          {provinceName(id)}
        </button>
      ))}
      {provinces.length > NEAREST && (
        <button type="button" className="forces-place-map" onClick={() => open(null)}>
          <Icon name="mapPin" />
          {t('conquest.world.forces.onMap')}
        </button>
      )}
    </div>
  );
}

/** What can be raised near the player: touch a place, touch a unit, see what it is worth and pay for it. */
export function Recruitment({ game, provinces }: { game: ConquestState; provinces: readonly string[] }) {
  const { t } = useTranslation();
  const [wantedPlace, setWantedPlace] = useState<string | null>(null);
  const [wantedType, setWantedType] = useState<FieldUnitType | null>(null);
  const province = provinces.find((id) => id === wantedPlace) ?? provinces[0]!;
  const types = raisableTypes(game, province);
  const chosen = types.find((type) => type === wantedType) ?? types[0]!;
  return (
    <section className="forces-recruitment" aria-labelledby="forces-recruit">
      <h3 id="forces-recruit">{t('conquest.world.ui.recruitAt', { place: provinceName(province) })}</h3>
      {provinces.length > 1 && (
        <PlaceChips provinces={provinces} chosen={province} onChoose={setWantedPlace} />
      )}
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
