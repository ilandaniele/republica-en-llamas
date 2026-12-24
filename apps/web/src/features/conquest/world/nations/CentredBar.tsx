import { signed } from '../../labels.js';

/** A meter from -100 to 100 that grows to either side of its middle. */
export function CentredBar({
  label,
  value,
  low,
  high,
}: {
  label: string;
  value: number;
  low: string;
  high: string;
}) {
  return (
    <div className="nations-bar" data-side={value < 0 ? 'low' : 'high'}>
      <div className="nations-bar-row">
        <h4>{label}</h4>
        <strong>{signed(value)}</strong>
      </div>
      <div
        className="nations-bar-track"
        role="meter"
        aria-label={label}
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <span className="nations-bar-fill" style={{ transform: `scaleX(${Math.abs(value) / 100})` }} />
      </div>
      <div className="nations-bar-ends" aria-hidden="true">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
