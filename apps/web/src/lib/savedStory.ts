import { browserStorage } from './browserStorage.js';

export const STORY_SAVE = 'conquest.save.v1';

export interface SavedStory {
  /** The same one the account keeps it under. */
  id: number;
  turn: number;
}

/** The story waiting in this browser, or null when there is none to go on with. */
export function savedStory(): SavedStory | null {
  try {
    const { game } = JSON.parse(browserStorage.getItem(STORY_SAVE) ?? '{}') as {
      game?: { seed: number; turn: number; isOver: boolean };
    };
    return game && !game.isOver ? { id: game.seed, turn: game.turn } : null;
  } catch {
    return null;
  }
}
