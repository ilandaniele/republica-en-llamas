import { GAME_OVER } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { useGameStore, type VarSnapshot } from '../../../stores/gameStore.js';
import { TrendArrow } from './Meter.js';
import { getMeterLevel } from './meterLevel.js';
import { DisclosureCaret } from './DisclosureCaret.js';

interface KeyIndicator {
  key: keyof VarSnapshot;
  label: string;
  icon: string;
  max: number;
  inverse: boolean;
  read: (state: GameState) => number;
}

const KEY_INDICATORS: KeyIndicator[] = [
  {
    key: 'popularity',
    label: 'Aprobación popular',
    icon: '★',
    max: 100,
    inverse: false,
    read: (s) => s.political.popularity,
  },
  {
    key: 'socialStability',
    label: 'Estabilidad social',
    icon: '⚖',
    max: 100,
    inverse: false,
    read: (s) => s.political.socialStability,
  },
  {
    key: 'inflation',
    label: 'Inflación',
    icon: '💸',
    max: GAME_OVER.MAX_INFLATION,
    inverse: true,
    read: (s) => s.economic.inflation,
  },
  {
    key: 'foreignReserves',
    label: 'Reservas internacionales',
    icon: '🏦',
    max: 100,
    inverse: false,
    read: (s) => s.economic.foreignReserves,
  },
  {
    key: 'publicDeficit',
    label: 'Déficit público',
    icon: '📊',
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
  const { pct, isCritical, barFillClass } = getMeterLevel(value, indicator.max, indicator.inverse);
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="sr-only">{`${indicator.label}: ${Math.round(value)}`}</span>
      <span
        aria-hidden="true"
        className={`flex items-center justify-center gap-0.5 font-bold tabular-nums ${isCritical ? 'text-crimson-400' : 'text-smoke-100'}`}
      >
        <span>{indicator.icon}</span>
        <span>{Math.round(value)}</span>
        <TrendArrow current={value} prev={prevValue} inverse={indicator.inverse} />
      </span>
      <span aria-hidden="true" className="pixel-bar-container !h-2 !border">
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
  const prevSnapshot = useGameStore((s) => s.prevVarSnapshot);

  return (
    <div className="sticky top-14 z-20 -mx-4 mb-4 bg-navy-800/95 px-4 py-2 shadow-[0_4px_0_var(--celeste-dark)] lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={controlsId}
        onClick={onToggle}
        className="block min-h-[44px] w-full select-none text-left transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transform-none"
      >
        <span className="mb-1.5 flex items-center justify-between text-sm uppercase tracking-wide">
          <span style={{ color: 'var(--celeste)' }}>Termómetro nacional</span>
          <span className="flex items-center gap-1 text-smoke-300">
            {open ? 'Ocultar' : 'Ver todo'}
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
