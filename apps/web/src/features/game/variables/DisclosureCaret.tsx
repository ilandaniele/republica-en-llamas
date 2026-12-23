import { Icon } from '../../../components/Icon.js';
export function DisclosureCaret({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block transition-transform duration-150 ease-out motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
    >
      <Icon name="chevronRight" />
    </span>
  );
}
