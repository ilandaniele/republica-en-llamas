import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestAction, ConquestProvince, ConquestState, UnitType } from '@republica/game-engine';
import { provinceName } from './labels.js';

export type MoveAction = Extract<ConquestAction, { type: 'move_troops' }>;

/** Destination and amount for a troop move; the caller renders the button that gives the order. */
export function MoveTroops({
  game,
  province,
  unit,
  limit = Number.POSITIVE_INFINITY,
  children,
}: {
  game: ConquestState;
  province: ConquestProvince;
  /** Type of the troops to move; online ones have none. */
  unit?: UnitType;
  /** Most troops one order may send, when the player's office caps it. */
  limit?: number;
  children: (action: MoveAction) => ReactNode;
}) {
  const { t } = useTranslation();
  const [target, setTarget] = useState(province.adjacent[0]!);
  const available = Math.max(1, Math.min(province.troops - 1, limit));
  const [amount, setAmount] = useState<number | null>(null);
  const safeAmount = Math.min(amount ?? available, available);
  return (
    <fieldset className="conquest-move">
      <legend>{t('conquest.action.move')}</legend>
      <label>
        <span>{t('conquest.panel.moveTo')}</span>
        <select value={target} onChange={(event) => setTarget(event.target.value)}>
          {province.adjacent.map((id) => (
            <option key={id} value={id}>
              {provinceName(id)} · {t(`conquest.force.${game.provinces[id]!.force}`)} ·{' '}
              {game.provinces[id]!.troops}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>
          {t('conquest.panel.amount')}: <strong className="tabular-nums">{safeAmount}</strong>
        </span>
        <input
          type="range"
          min={1}
          max={available}
          value={safeAmount}
          onChange={(event) => setAmount(Number(event.target.value))}
        />
      </label>
      {children({
        type: 'move_troops',
        from: province.id,
        to: target,
        amount: safeAmount,
        ...(unit && { unit }),
      })}
    </fieldset>
  );
}
