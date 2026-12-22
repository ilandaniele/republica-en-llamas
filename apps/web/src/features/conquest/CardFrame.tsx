import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Modal } from '../../components/Modal.js';

type CardLabel = { 'aria-labelledby': string; 'aria-describedby'?: string } | { 'aria-label': string };

type Props = CardLabel & {
  /** Beside the map, so the player sees where it happens, instead of over it. */
  docked: boolean;
  className: string;
  onEscape?: () => void;
  children: ReactNode;
};

function DockedCard({ className, children, ...label }: Omit<Props, 'docked' | 'onEscape'>) {
  const ref = useRef<HTMLElement>(null);
  // Ending the turn removes the button that had the focus, and may leave the new card off screen.
  useEffect(() => ref.current?.focus(), []);
  return (
    <section ref={ref} tabIndex={-1} className={`${className} conquest-docked`} {...label}>
      {children}
    </section>
  );
}

/** Holds a turn's card: a dialog on small screens, a part of the side column where there is room. */
export function CardFrame({ docked, onEscape, ...card }: Props) {
  if (docked) return <DockedCard {...card} />;
  return (
    <div className="conquest-backdrop conquest-backdrop-scroll">
      <Modal {...card} {...(onEscape && { onEscape })} />
    </div>
  );
}
