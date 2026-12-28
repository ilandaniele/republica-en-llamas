import type { ReactNode } from 'react';
import { Modal } from '../../components/Modal.js';

type CardLabel = { 'aria-labelledby': string; 'aria-describedby'?: string } | { 'aria-label': string };

type Props = CardLabel & {
  className: string;
  onEscape?: () => void;
  children: ReactNode;
};

/** Holds a turn's card: it pops up in the middle of the screen, over the map. */
export function CardFrame(props: Props) {
  return (
    <div className="conquest-backdrop conquest-deal">
      <Modal {...props} />
    </div>
  );
}
