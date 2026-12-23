import { useTranslation } from 'react-i18next';
import { GAME_OVER } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { useGameStore, type VarSnapshot } from '../../../stores/gameStore.js';
import { TrendArrow } from './Meter.js';
import { getMeterLevel } from './meterLevel.js';
import { DisclosureCaret } from './DisclosureCaret.js';
import { Icon, type IconName } from '../../../components/Icon.js';

interface KeyIndicator {
  key: keyof VarSnapshot;
  icon: IconName;
  max: number;
  inverse: boolean;
  read: (state: GameState) => number;
}

const KEY_INDICATORS: KeyIndicator[] = [
  {
    key: 'popularity',
    icon: 'star',
    max: 100,
    inverse: false,
    read: (s) => s.political.popularity,
  },
  {
    key: 'socialStability',
    icon: 'scale',
    max: 100,
    inverse: false,
    read: (s) => s.political.socialStability,
  },
  {
    key: 'inflation',
    icon: 'banknote',
    max: GAME_OVER.MAX_INFLATION,
    inverse: true,
    read: (s) => s.economic.inflation,
  },
  {
    key: 'foreignReserves',
    icon: 'bank',
    max: 100,
    inverse: false,
    read: (s) => s.economic.foreignReserves,
  },
  {
    key: 'publicDeficit',
    icon: 'chartBar',
    max: 100,
    inverse: true,
    read: (s) => s.economic.publicDeficit,
  },
];

function MiniMeter({
  indicator,
  value,
  prevValue,
}: {
  indicator: KeyIndicator;
  value: number;
  prevValue: number | undefined;
}) {
  const { t } = useTranslation();
  const { pct, isCritical, barFillClass } = getMeterLevel(value, indicator.max, indicator.inverse);
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="sr-only">{`${t(`meter.${indicator.key}`)}: ${Math.round(value)}`}</span>
      <span
        aria-hidden="true"
        className={`flex items-center justify-center gap-0.5 font-bold tabular-nums ${isCritical ? 'text-crimson-400' : 'text-smoke-100'}`}
      >
        <Icon name={indicator.icon} />
        <span>{Math.round(value)}</span>
        <TrendArrow current={value} prev={prevValue} inverse={indicator.inverse} />
      </span>
      <span aria-hidden="true" className="pixel-bar-container !h-1.5">
        <span className={`pixel-bar-fill block ${barFillClass}`} style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

interface IndicatorsSummaryBarProps {
  state: GameState;
  open: boolean;
  controlsId: string;
  onToggle: () => void;
}

export function IndicatorsSummaryBar({ state, open, controlsId, onToggle }: IndicatorsSummaryBarProps) {
  const { t } = useTranslation();
  const prevSnapshot = useGameStore((s) => s.prevVarSnapshot);

  return (
    <div className="indicators-summary sticky top-0 z-20 -mx-4 mb-4 bg-navy-900/95 px-4 pb-2 shadow-lg lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={controlsId}
        onClick={onToggle}
        className="block min-h-[44px] w-full select-none text-left transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transform-none"
      >
        <span className="mb-1.5 flex items-center justify-between text-sm">
          <span className="font-semibold text-smoke-100">{t('indicators.title')}</span>
          <span className="flex items-center gap-1 text-smoke-300">
            {t(open ? 'indicators.hide' : 'indicators.show')}
            <DisclosureCaret open={open} />
          </span>
        </span>
        <span className="grid grid-cols-5 gap-2 text-sm">
          {KEY_INDICATORS.map((indicator) => (
            <MiniMeter
              key={indicator.key}
              indicator={indicator}
              value={indicator.read(state)}
              prevValue={prevSnapshot?.[indicator.key]}
            />
          ))}
        </span>
      </button>
    </div>
  );
}
