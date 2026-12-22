import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ForceUnits, UnitType } from '@republica/game-engine';
import { UNIT_COLORS } from '../../../components/country-map/orders/unitMarks.js';

/** Radio chips to choose a type of troops, each with how many there are. */
export function UnitPicker({
  units,
  options,
  value,
  onChange,
  isDisabled,
}: {
  units: ForceUnits;
  options: readonly UnitType[];
  value: UnitType;
  onChange: (unit: UnitType) => void;
  isDisabled?: (unit: UnitType) => boolean;
}) {
  const { t } = useTranslation();
  const name = useId();
  return (
    <fieldset className="conquest-units">
      <legend className="sr-only">{t('conquest.orders.type')}</legend>
      {options.map((unit) => (
        <label key={unit} className="conquest-unit">
          <input
            type="radio"
            name={name}
            checked={value === unit}
            disabled={isDisabled?.(unit) ?? false}
            onChange={() => onChange(unit)}
          />
          <span className="conquest-swatch" style={{ background: UNIT_COLORS[unit] }} aria-hidden="true" />
          <span>{t(`conquest.unit.${unit}`)}</span>
          <strong className="tabular-nums">{units[unit]}</strong>
        </label>
      ))}
    </fieldset>
  );
}
