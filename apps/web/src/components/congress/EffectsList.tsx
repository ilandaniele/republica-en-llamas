import { useTranslation } from 'react-i18next';
import type { ChoiceEffect, NumericEffectKey } from '@republica/game-engine';
import { Icon } from '../Icon.js';

interface EffectLine {
  key: NumericEffectKey;
  lowerIsBetter?: boolean;
  unit?: string;
}

const EFFECT_LINES: EffectLine[] = [
  { key: 'popularityDelta' },
  { key: 'stabilityDelta' },
  { key: 'marketConfidenceDelta' },
  { key: 'deficitDelta', lowerIsBetter: true, unit: '%' },
  { key: 'foreignReservesDelta' },
  { key: 'inflationDelta', lowerIsBetter: true, unit: '%' },
  { key: 'mediaCredibilityDelta' },
  { key: 'currencyStrengthDelta' },
  { key: 'gdpGrowthDelta', unit: '%' },
  { key: 'governmentSeatsDelta' },
  { key: 'emergencyDecreeDelta', lowerIsBetter: true },
];

function DeltaLine({ label, delta, line }: { label: string; delta: number; line: EffectLine }) {
  const good = line.lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <p className={good ? 'text-green-400' : 'text-crimson-400'}>
      <Icon name={delta > 0 ? 'caretUp' : 'caretDown'} /> {label} {delta > 0 ? '+' : '-'}
      {Math.abs(delta)}
      {line.unit ?? ''}
    </p>
  );
}

export function EffectsList({ effects }: { effects: ChoiceEffect }) {
  const { t } = useTranslation();
  const lines = EFFECT_LINES.filter((line) => (effects[line.key] ?? 0) !== 0);
  const lawPromulgated = (effects.lawsPassedDelta ?? 0) > 0;
  if (lines.length === 0 && !lawPromulgated) return <p className="text-smoke-500">{t('effect.none')}</p>;
  return (
    <div className="space-y-1">
      {lines.map((line) => (
        <DeltaLine key={line.key} label={t(`effect.${line.key}`)} delta={effects[line.key]!} line={line} />
      ))}
      {lawPromulgated && <p className="text-green-400">{t('effect.lawPromulgated')}</p>}
    </div>
  );
}
