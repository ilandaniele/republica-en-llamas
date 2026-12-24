import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_COSTS,
  PEACE_TRAINING,
  UNIT_TYPES,
  commandError,
  commandedUnits,
  movableTroops,
  recruitError,
  trainingCost,
} from '@republica/game-engine';
import type { ConquestProvince, ConquestState, UnitType } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { MoveTroops } from '../MoveTroops.js';
import { useConquestPlay } from '../conquestPlay.js';
import { effectChips, errorText } from '../labels.js';
import { UnitPicker } from './UnitPicker.js';
import './orders.css';

function MoveOrders({
  game,
  province,
  unit,
}: {
  game: ConquestState;
  province: ConquestProvince;
  unit: UnitType;
}) {
  const { t } = useTranslation();
  const { startOrder } = useConquestPlay();
  return (
    <>
      <button type="button" className="conquest-button" onClick={() => startOrder(province.id, unit)}>
        {t('conquest.orders.onMap')}
      </button>
      <MoveTroops game={game} province={province} unit={unit} limit={movableTroops(game, province.id, unit)}>
        {(action) => {
          const joins = game.provinces[action.to]!.force === province.force;
          return (
            <ActionButton game={game} action={action} tone="war">
              {t(joins ? 'conquest.orders.move' : 'conquest.orders.attack', {
                unit: t(`conquest.unit.${unit}`),
              })}
            </ActionButton>
          );
        }}
      </MoveTroops>
    </>
  );
}

function TrainOrder({ game, id, unit }: { game: ConquestState; id: string; unit: UnitType }) {
  const { t } = useTranslation();
  const { support, unrest } = PEACE_TRAINING;
  return (
    <>
      <ActionButton
        game={game}
        action={{ type: 'train_troops', province: id, unit }}
        cost={trainingCost(game)}
        tone="war"
      >
        {t('conquest.orders.train', { unit: t(`conquest.unit.${unit}`) })}
        {!game.warMode && (
          <small className="conquest-action-effects">{effectChips(t, { support, unrest }).join(' · ')}</small>
        )}
      </ActionButton>
      {!game.warMode && (
        <p className="conquest-muted">
          {t('conquest.orders.peaceTraining', { peace: trainingCost(game), war: CONQUEST_COSTS.train })}
        </p>
      )}
    </>
  );
}

/** The forces of a province by type: what each one is for, and training or moving the chosen one. */
export function TroopOrders({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const { id } = province;
  const units = province.units!;
  const commanded = commandedUnits(game, id);
  const [picked, setPicked] = useState<UnitType | null>(null);
  const unit = picked ?? commanded[0] ?? UNIT_TYPES.find((type) => units[type] > 0) ?? 'army';
  if (!game.warMode && !commanded.length) return null;
  const trainError = recruitError(game, id, unit);
  const moveError = commandError(game, id, unit);
  return (
    <fieldset className="conquest-troops">
      <legend>{t('conquest.orders.title')}</legend>
      <UnitPicker units={units} options={UNIT_TYPES} value={unit} onChange={setPicked} />
      <p className="conquest-muted">{t(`conquest.unit.role.${unit}`)}</p>
      <TrainOrder game={game} id={id} unit={unit} />
      {!game.world && movableTroops(game, id, unit) > 0 && (
        <MoveOrders game={game} province={province} unit={unit} />
      )}
      {moveError && moveError !== trainError && units[unit] > 0 && (
        <p className="conquest-action-reason">{errorText(t, moveError, game)}</p>
      )}
    </fieldset>
  );
}
