import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UNIT_TYPES,
  commandError,
  conquestActionError,
  movableTroops,
  troopDestinations,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../conquestStore.js';
import type { TroopOrder } from '../conquestStore.js';
import { errorText, provinceName } from '../labels.js';
import { UnitPicker } from './UnitPicker.js';
import { orderAction } from './useMapOrders.js';
import './orders.css';

function AmountStepper({ order, max }: { order: TroopOrder; max: number }) {
  const { t } = useTranslation();
  const updateOrder = useConquestStore((s) => s.updateOrder);
  const { amount } = order;
  return (
    <div className="conquest-order-amount" role="group" aria-label={t('conquest.panel.amount')}>
      <button
        type="button"
        className="conquest-icon-button"
        disabled={amount <= 1}
        onClick={() => updateOrder({ amount: amount - 1 })}
        aria-label={t('conquest.orders.less')}
      >
        −
      </button>
      <output className="tabular-nums">{t('conquest.orders.amount', { amount, max })}</output>
      <button
        type="button"
        className="conquest-icon-button"
        disabled={amount >= max}
        onClick={() => updateOrder({ amount: amount + 1 })}
        aria-label={t('conquest.orders.more')}
      >
        +
      </button>
      <button
        type="button"
        className="conquest-button"
        disabled={amount >= max}
        onClick={() => updateOrder({ amount: max })}
      >
        {t('conquest.orders.all')}
      </button>
    </div>
  );
}

/** The order being given on the map: which troops, how many, and what to tap next. */
export function OrderBar({ game, order }: { game: ConquestState; order: TroopOrder }) {
  const { t } = useTranslation();
  const updateOrder = useConquestStore((s) => s.updateOrder);
  const cancelOrder = useConquestStore((s) => s.cancelOrder);
  const bar = useRef<HTMLElement>(null);
  const { from, unit } = order;
  const units = game.provinces[from]!.units!;
  const present = UNIT_TYPES.filter((type) => units[type] > 0);
  const refusals = present.flatMap((type) => {
    const error = commandError(game, from, type);
    return error ? [errorText(t, error, game)] : [];
  });
  const error = conquestActionError(game, orderAction(order, troopDestinations(game, from)[0]!.id));

  useEffect(() => {
    bar.current!.focus({ preventScroll: true });
    bar.current!.closest('.conquest-map-column')?.scrollIntoView?.({ block: 'nearest' });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancelOrder();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelOrder]);

  return (
    <section ref={bar} className="conquest-orderbar" tabIndex={-1} aria-labelledby="conquest-orderbar-title">
      <header className="conquest-panel-header">
        <div>
          <h2 id="conquest-orderbar-title" className="conquest-orderbar-title">
            {t('conquest.orders.barTitle', { province: provinceName(from) })}
          </h2>
          <p role="status" className="conquest-orderbar-hint" data-error={!!error}>
            {error ? errorText(t, error, game) : t('conquest.orders.pick')}
          </p>
        </div>
        <button
          type="button"
          className="conquest-icon-button"
          onClick={cancelOrder}
          aria-label={t('conquest.orders.cancel')}
        >
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
            <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </header>
      <UnitPicker
        units={units}
        options={present}
        value={unit}
        onChange={(next) => updateOrder({ unit: next })}
        isDisabled={(type) => movableTroops(game, from, type) === 0}
      />
      {refusals.length > 0 && <p className="conquest-orderbar-refusals">{refusals.join(' ')}</p>}
      <AmountStepper order={order} max={movableTroops(game, from, unit)} />
    </section>
  );
}
