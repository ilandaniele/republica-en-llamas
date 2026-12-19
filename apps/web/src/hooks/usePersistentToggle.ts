import { useState } from 'react';
import { browserStorage } from '../lib/browserStorage.js';

function readFlag(key: string, fallback: boolean): boolean {
  const stored = browserStorage.getItem(key);
  return stored === null ? fallback : stored === '1';
}

export function usePersistentToggle(key: string, defaultOpen: boolean) {
  const [open, setOpen] = useState(() => readFlag(key, defaultOpen));
  const toggle = () => {
    const next = !open;
    browserStorage.setItem(key, next ? '1' : '0');
    setOpen(next);
  };
  return [open, toggle] as const;
}
