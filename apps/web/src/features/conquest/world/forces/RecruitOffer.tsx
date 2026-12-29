import { useTranslation } from 'react-i18next';
import {
  UNIT_PROFILES,
  argentineUnits,
  columnError,
  isColumnType,
  lacksTech,
  leadsResistance,
  raiseCost,
} from '@republica/game-engine';
import type { ConquestState, FieldUnitType } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { OrderButton } from '../OrderButton.js';

const TRAITS = [
  { trait: 'attack', name: 'attackPower', icon: 'swords' },
  { trait: 'defense', name: 'defense', icon: 'shield' },
  { trait: 'moves', name: 'moves', icon: 'boot' },
  { trait: 'range', name: 'range', icon: 'target' },
] as const;

/** The kind of unit about to be raised: what it is good at and the button that pays for it. */
export function RecruitOffer({
  game,
  type,
  province,
}: {
  game: ConquestState;
  type: FieldUnitType;
  province: string;
}) {
  const { t } = useTranslation();
  const profile = UNIT_PROFILES[type];
  const gear = leadsResistance(game) ? undefined : argentineUnits(type)[0]?.gear;
  const canForm = isColumnType(type) && columnError(game, type, province) !== 'no_command';
  return (
    <div className="forces-offer">
      <h4>
        {t(`conquest.world.unit.${type}`)}
        {gear && <span>{gear}</span>}
      </h4>
      <p>{t(`conquest.world.unitHint.${type}`)}</p>
      <dl>
        {TRAITS.map(({ trait, name, icon }) => (
          <div key={trait}>
            <dt>
              <Icon name={icon} />
              <span>{t(`conquest.world.ui.${name}`)}</span>
            </dt>
            <dd>{profile[trait]}</dd>
          </div>
        ))}
      </dl>
      <div className="forces-offer-orders">
        {lacksTech(game, type) ? (
          <p className="forces-offer-lock">
            <Icon name="lock" />
            {t('conquest.world.ui.lockedBy', { tech: t(`conquest.world.tech.${profile.tech}`) })}
          </p>
        ) : (
          <OrderButton
            game={game}
            action={{ type: 'raise_unit', unit: type, province }}
            cost={raiseCost(game, type)}
            tone="primary"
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
    </div>
  );
}
