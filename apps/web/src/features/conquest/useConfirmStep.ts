import { useEffect, useRef, useState } from 'react';

/** An action asked twice: opening the step focuses its way out, and Escape or cancelling goes back. */
export function useConfirmStep() {
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const toggle = () => setConfirming((open) => !open);
  const close = () => {
    setConfirming(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!confirming) return;
    cancel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming]);
  return { confirming, trigger, cancel, toggle, close };
}
