import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { commandsUnit, garrisonable } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { ConfirmOrder } from '../ConfirmOrder.js';
import { OrderButton } from '../OrderButton.js';
import { unitKit, unitName } from '../unitNames.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { healthOf } from './health.js';
import { UnitDestinations } from './UnitDestinations.js';

function CommandFace({ icon, text }: { icon: IconName; text: string }) {
  return (
    <span className="forces-command">
      <Icon name={icon} />
      {text}
    </span>
  );
}

/** Who the chosen unit is and everything it can be told to do, one icon each. */
export function UnitCommands({
  game,
  unit,
  enemies,
}: {
  game: ConquestState;
  unit: FieldUnit;
  enemies: FieldUnit[];
}) {
  const { t } = useTranslation();
  const [isMarching, setIsMarching] = useState(false);
  const isYours = commandsUnit(game, unit);
  const place = cellName(t, unit.cell);
  const facts = [
    t(`conquest.world.forces.health.${healthOf(unit.strength)}`),
    unitKit(t, unit),
    unit.target === undefined
      ? place
      : t('conquest.world.ui.marching', { place, target: cellName(t, unit.target) }),
  ];
  return (
    <section className="forces-chosen" aria-label={t('conquest.world.forces.chosen')}>
      <h3>{unitName(t, game, unit)}</h3>
      <p>{facts.filter(Boolean).join('. ')}</p>
      <div className="forces-commands">
        <button type="button" className="conquest-button" onClick={() => showOnMap(unit.id, unit.cell)}>
          <CommandFace icon="mapPin" text={t('conquest.world.ui.showOnMap')} />
        </button>
        {isYours && (
          <button
            type="button"
            className="conquest-button"
            aria-expanded={isMarching}
            onClick={() => setIsMarching(!isMarching)}
          >
            <CommandFace icon="swords" text={t('conquest.world.ui.sendTo')} />
          </button>
        )}
        {isYours && garrisonable(game, unit) && (
          <OrderButton game={game} action={{ type: 'garrison_unit', unit: unit.id }}>
            <CommandFace icon="fort" text={t('conquest.world.forces.garrison')} />
          </OrderButton>
        )}
        {isYours && (
          <ConfirmOrder
            game={game}
            action={{ type: 'disband_unit', unit: unit.id }}
            question={t('conquest.world.forces.disbandQuestion')}
            confirm={t('conquest.world.ui.disbandSure')}
            cancel={t('conquest.world.forces.disbandKeep')}
          >
            <CommandFace icon="scatter" text={t('conquest.world.ui.disband')} />
          </ConfirmOrder>
        )}
      </div>
      {isMarching && <UnitDestinations game={game} unit={unit} enemies={enemies} />}
    </section>
  );
}
