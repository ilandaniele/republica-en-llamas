import './pieceBar.css';

/** How full something is, as a bar and a number. */
export function Gauge({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="piece-gauge">
      <span>{label}</span>
      <span
        className="piece-gauge-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <span style={{ transform: `scaleX(${Math.min(1, value / max)})` }} />
      </span>
      <strong>{Math.round((value / max) * 100)}%</strong>
    </div>
  );
}
