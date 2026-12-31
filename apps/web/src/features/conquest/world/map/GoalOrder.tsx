import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { cityAt } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { useConquestStore } from '../../conquestStore.js';
import { hasMouse } from '../../layout.js';
import { cellName, worldErrorText } from '../worldLabels.js';
import { useWorldStore } from '../worldStore.js';
import { goalOf, moveOrder } from './orders.js';

/** Where the piece would go, how long it takes or what the fight looks like, and the button that sends it. */
export function GoalOrder({
  game,
  unit,
  cell,
}: {
  game: ConquestState;
  unit: FieldUnit | undefined;
  cell: number;
}) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  const aim = useWorldStore((s) => s.aim);
  const lookAt = useWorldStore((s) => s.lookAt);
  const visitTown = useWorldStore((s) => s.visitTown);
  const { error, isAttack, label, route } = goalOf(t, game, unit, cell);
  const place = cellName(t, cell);
  const confirm = useRef<HTMLButtonElement>(null);
  useEffect(() => confirm.current?.focus({ preventScroll: true }), [cell]);
  const go = () => {
    command(moveOrder(unit, cell));
    aim(null);
    lookAt(cell, unit?.id ?? 'hero');
  };
  return (
    <div className="piece-goal" role="status">
      <p>
        <strong>{t(isAttack ? 'conquest.world.ui.attackAt' : 'conquest.world.ui.goTo', { place })}</strong>
        <span>{error ? worldErrorText(t, error) : label}</span>
        {isAttack && route && route.turns > 1 && (
          <span>{t('conquest.world.ui.arrivesIn', { count: route.turns })}</span>
        )}
      </p>
      <div className="piece-goal-buttons world-orders">
        {cityAt(cell) && !hasMouse() && (
          <button type="button" className="conquest-button" onClick={() => visitTown(cell)}>
            {t('conquest.play.province', { place })}
          </button>
        )}
        <button type="button" className="conquest-button" onClick={() => aim(null)}>
          {t('conquest.world.ui.cancel')}
        </button>
        <button
          ref={confirm}
          type="button"
          className="conquest-button"
          data-tone={isAttack ? 'end' : 'primary'}
          disabled={!!error}
          onClick={go}
        >
          {t(isAttack ? 'conquest.world.ui.attack' : 'conquest.world.ui.go')}
        </button>
      </div>
    </div>
  );
}
