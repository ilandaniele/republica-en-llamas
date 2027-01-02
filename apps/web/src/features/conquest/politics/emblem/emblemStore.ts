import { create } from 'zustand';
import { parseEmblem } from '@republica/game-engine';
import type { Emblem } from '@republica/game-engine';
import { markLocalChange } from '../../cloud/syncMark.js';
import { loadEmblem, saveEmblem } from './emblem.js';
import type { StoredEmblem } from './emblem.js';

interface EmblemStore extends StoredEmblem {
  setEmblem: (emblem: Emblem | null) => void;
}

/** The party emblem is cosmetic: it never enters the game state, and only the owner's cloud save carries it. */
export const useEmblemStore = create<EmblemStore>((set) => ({
  ...loadEmblem(),
  setEmblem: (value) => {
    const emblem = parseEmblem(value);
    saveEmblem(emblem);
    markLocalChange();
    set({ emblem, mayTravel: true });
  },
}));

/** What the cloud save may carry; undefined says nothing about the emblem. */
export function cloudEmblem(): Emblem | null | undefined {
  const { emblem, mayTravel } = useEmblemStore.getState();
  return mayTravel ? emblem : undefined;
}

/** Takes the emblem another tab stored. */
export const followStoredEmblem = () => useEmblemStore.setState(loadEmblem());

export const clearEmblem = () => useEmblemStore.getState().setEmblem(null);
