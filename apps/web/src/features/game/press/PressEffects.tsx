import { useTranslation } from 'react-i18next';
import type { PressAftermath, PressChange, PressStat } from '@republica/game-engine';
import { formatNumber } from '../../../lib/locale.js';
import { pressStatKey } from './pressStatKey.js';
import { Icon } from '../../../components/Icon.js';

const formatDelta = (delta: number) =>
  formatNumber(delta, { maximumFractionDigits: 1, signDisplay: 'exceptZero' });

function PressEffect({ delta, isGood, text }: { delta: number; isGood: boolean; text: string }) {
  return (
    <span className={`tabular-nums ${isGood ? 'text-green-400' : 'text-crimson-300'}`}>
      <Icon name={delta > 0 ? 'caretUp' : 'caretDown'} /> {text}
    </span>
  );
}

export function PressChanges({ changes }: { changes: PressChange[] }) {
  const { t } = useTranslation();
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {changes.map(({ stat, delta, isGood }) => (
        <PressEffect
          key={stat}
          delta={delta}
          isGood={isGood}
          text={`${t(pressStatKey(stat))} ${formatDelta(delta)}`}
        />
      ))}
    </span>
  );
}

export function PressAftermathLine({ aftermath, stat }: { aftermath: PressAftermath; stat: PressStat }) {
  const { t } = useTranslation();
  const { popularityPerTurn, turns } = aftermath;
  return (
    <PressEffect
      delta={popularityPerTurn}
      isGood={popularityPerTurn > 0}
      text={t('press.aftermath', {
        stat: t(pressStatKey(stat)),
        delta: formatDelta(popularityPerTurn),
        count: turns,
      })}
    />
  );
}
