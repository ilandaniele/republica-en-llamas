import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { alarmLevel, alarmText } from './readings.js';

const MINUTES = Array.from({ length: 13 }, (_, index) => index);
const DEGREES = 90;

/** The clock of the end of the world: the hand climbs to midnight as the alarm grows. */
export function AlarmClock({ alarm }: { alarm: number }) {
  const { t } = useTranslation();
  const label = t('conquest.atom.alarm');
  return (
    <div className="atom-clock" data-level={alarmLevel(alarm)}>
      <svg
        viewBox="0 0 104 104"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(alarm)}
        aria-valuetext={alarmText(t, alarm)}
        style={{ '--hand': `${(alarm / 100 - 1) * DEGREES}deg` } as CSSProperties}
      >
        <path className="atom-clock-face" d="M100 100V6A94 94 0 0 0 6 100z" />
        {MINUTES.map((minute) => (
          <line
            key={minute}
            className="atom-clock-tick"
            data-midnight={minute === MINUTES.length - 1}
            x1="100"
            x2="100"
            y1="11"
            y2={minute % 3 === 0 ? 24 : 18}
            transform={`rotate(${(minute / (MINUTES.length - 1) - 1) * DEGREES} 100 100)`}
          />
        ))}
        <path className="atom-clock-hand" d="M97 100 100 20 103 100z" />
        <circle className="atom-clock-pin" cx="100" cy="100" r="5" />
      </svg>
      <div>
        <h3 id="atom-alarm">{label}</h3>
        <p className="atom-clock-value">{alarmText(t, alarm)}</p>
        <p>{t('conquest.atom.clockHint')}</p>
      </div>
    </div>
  );
}
