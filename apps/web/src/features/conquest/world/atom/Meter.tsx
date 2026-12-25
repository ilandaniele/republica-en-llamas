/** A bar from 0 to 100, with a mark where something has to happen first. */
export function Meter({
  label,
  value,
  text,
  gate,
  tone = 'plain',
}: {
  label: string;
  value: number;
  text: string;
  gate?: number;
  tone?: 'plain' | 'danger';
}) {
  return (
    <div className="atom-meter" data-tone={tone}>
      <div>
        <h4>{label}</h4>
        <span>{text}</span>
      </div>
      <div
        className="atom-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        <span style={{ transform: `scaleX(${value / 100})` }} />
        {gate !== undefined && <i style={{ left: `${gate}%` }} />}
      </div>
    </div>
  );
}
