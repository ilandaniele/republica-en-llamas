import { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getMeterLevel } from './meterLevel.js';
import { Icon, type IconName } from '../../../components/Icon.js';

export type FlashDir = 'up' | 'down' | null;

interface MeterProps {
  label: string;
  value: number;
  prevValue?: number | undefined;
  max?: number | undefined;
  color: string;
  icon: IconName;
  hasDetails?: boolean | undefined;
  inverse?: boolean | undefined;
  flashDir?: FlashDir | undefined;
}

export function TrendArrow({
  current,
  prev,
  inverse = false,
}: {
  current: number;
  prev?: number | undefined;
  inverse?: boolean | undefined;
}) {
  const { t } = useTranslation();
  if (prev === undefined) return null;
  const delta = current - prev;
  if (Math.abs(delta) < 1)
    return (
      <span className="text-xs text-smoke-300">
        <Icon name="arrowRight" />
        <span className="sr-only">{t('icon.steady')}</span>
      </span>
    );
  const goingUp = delta > 0;
  // For higher-is-better vars: up = green. For lower-is-better (inverse): down = green.
  const isGood = inverse ? !goingUp : goingUp;
  const isVeryBig = Math.abs(delta) > 10;
  const direction = goingUp ? 'arrowUp' : 'arrowDown';
  const trendLabel = <span className="sr-only">{t(goingUp ? 'icon.up' : 'icon.down')}</span>;
  if (isVeryBig) {
    return (
      <span className={isGood ? 'text-sm text-green-400' : 'text-sm text-crimson-400'}>
        <Icon name={`${direction}Double`} />
        {trendLabel}
      </span>
    );
  }
  return (
    <span className={isGood ? 'text-xs text-green-400' : 'text-xs text-crimson-400'}>
      <Icon name={direction} />
      {trendLabel}
    </span>
  );
}

function AnimatedNumber({ value, inverse = false }: { value: number; inverse?: boolean }) {
  const [displayed, setDisplayed] = useState(value);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current !== value) {
      const delta = value - prev.current;
      const goingUp = delta > 0;
      // For inverse vars (inflation, deficit): going up = bad; for normal vars: going up = good
      const isGood = inverse ? !goingUp : goingUp;
      setFlash(isGood ? 'good' : 'bad');
      const timer = setTimeout(() => {
        setDisplayed(value);
        setFlash(null);
        prev.current = value;
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [value, inverse]);

  return (
    <m.span
      animate={flash ? { scale: [1, 1.2, 1] } : {}}
      transition={{ duration: 0.3 }}
      className={
        flash === 'good' ? 'text-green-400' : flash === 'bad' ? 'text-crimson-400' : 'text-smoke-100'
      }
    >
      {Math.round(displayed)}
    </m.span>
  );
}

export function Meter({
  label,
  value,
  prevValue,
  max = 100,
  icon,
  hasDetails,
  inverse = false,
  flashDir,
}: MeterProps) {
  const { pct, isCritical, isDanger, barFillClass } = getMeterLevel(value, max, inverse);
  const flashClass =
    flashDir === 'up' ? 'animate-bar-flash-up' : flashDir === 'down' ? 'animate-bar-flash-down' : '';

  return (
    <div className="variable-meter">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span
          className={`flex items-center gap-1 ${isCritical ? 'text-crimson-400' : isDanger ? 'text-gold-400' : 'text-smoke-400'}`}
        >
          <Icon name={icon} /> {label}
          {hasDetails && <Icon name="search" />}
          {isDanger && <span className="text-crimson-400"> !</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1 font-bold tabular-nums">
          <TrendArrow current={value} prev={prevValue} inverse={inverse} />
          <AnimatedNumber value={Math.round(value)} inverse={inverse} />
        </span>
      </div>
      <div
        className={`pixel-bar-container ${flashClass}`}
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className={`pixel-bar-fill ${barFillClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
