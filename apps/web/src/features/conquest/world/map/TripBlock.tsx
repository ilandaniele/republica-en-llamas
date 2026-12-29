import { useTranslation } from 'react-i18next';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { OrderButton } from '../OrderButton.js';
import { cellName } from '../worldLabels.js';
import { useWorldStore } from '../worldStore.js';
import { turnsToGo } from './orders.js';

/** A journey that takes more than a turn: where to, how long is left and how to leave it. */
export function TripBlock({ game, unit }: { game: ConquestState; unit: FieldUnit | undefined }) {
  const { t } = useTranslation();
  const lookAt = useWorldStore((s) => s.lookAt);
  const target = (unit ?? game.world!.hero).target!;
  const count = turnsToGo(game, unit);
  return (
    <div className="piece-trip" role="status">
      <Icon name="flag" />
      <p>
        <strong>{t('conquest.world.ui.tripTo', { place: cellName(t, target) })}</strong>
        <span>{t('conquest.world.ui.tripHint', { count })}</span>
      </p>
      <div className="piece-trip-buttons world-orders">
        <button type="button" className="conquest-button" onClick={() => lookAt(target)}>
          {t('conquest.world.ui.seeDestination')}
        </button>
        <OrderButton game={game} action={unit ? { type: 'halt_unit', unit: unit.id } : { type: 'stay' }}>
          {t(unit ? 'conquest.world.ui.halt' : 'conquest.world.ui.stay')}
        </OrderButton>
      </div>
    </div>
  );
}
