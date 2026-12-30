import { useEffect } from 'react';
import { useConquestStore } from '../../conquestStore.js';
import { useWorldStore } from '../worldStore.js';

const isSomethingOver = () => document.querySelector('[role="dialog"], .hud-help') !== null;

/** Escape takes back the order being given and then lets go of whatever is picked. */
export function useEscapeToUnpick() {
  useEffect(() => {
    const onKey = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape' || isSomethingOver()) return;
      const { goal, aim, pick } = useWorldStore.getState();
      if (goal !== null) return aim(null);
      pick(null);
      useConquestStore.getState().select(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}
