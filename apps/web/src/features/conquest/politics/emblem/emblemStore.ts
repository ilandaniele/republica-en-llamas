import { create } from 'zustand';
import { loadEmblem, parseEmblem, saveEmblem } from './emblem.js';
import type { Emblem } from './emblem.js';

interface EmblemStore {
  emblem: Emblem | null;
  setEmblem: (emblem: Emblem | null) => void;
}

/** The party emblem is cosmetic and local: it never enters the game state or leaves the device. */
export const useEmblemStore = create<EmblemStore>((set) => ({
  emblem: loadEmblem(),
  setEmblem: (value) => {
    const emblem = parseEmblem(value);
    saveEmblem(emblem);
    set({ emblem });
  },
}));

export const clearEmblem = () => useEmblemStore.getState().setEmblem(null);
