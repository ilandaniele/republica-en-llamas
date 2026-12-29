import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { signed } from '../../labels.js';

/** A meter from -100 to 100 that grows to either side of its middle. */
export function CentredBar({
  icon,
  name,
  label = name,
  value,
}: {
  icon: IconName;
  name: string;
  /** The whole name of the figure, for whoever hears it. */
  label?: string;
  value: number;
}) {
  return (
    <div className="nations-gauge" data-side={value < 0 ? 'low' : 'high'}>
      <p>
        <Icon name={icon} />
        <span>{name}</span>
        <strong key={value}>{signed(value)}</strong>
      </p>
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
    </div>
  );
}
