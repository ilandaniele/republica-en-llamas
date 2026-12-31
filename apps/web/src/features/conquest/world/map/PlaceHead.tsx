import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { CloseButton } from '../../CloseButton.js';

/** The heading of the card of a place: what it is, where it is and the way out. */
export function PlaceHead({
  icon,
  name,
  detail,
  closeLabel,
  onClose,
}: {
  icon: IconName;
  name: string;
  detail: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="piece-head">
      <span className="piece-icon">
        <Icon name={icon} />
      </span>
      <div className="piece-name">
        <h2>{name}</h2>
        <p>{detail}</p>
      </div>
      <CloseButton label={closeLabel} onClick={onClose} />
    </div>
  );
}
