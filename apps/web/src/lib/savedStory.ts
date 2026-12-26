import { browserStorage } from './browserStorage.js';

export const STORY_SAVE = 'conquest.save.v1';

/** The turn of the story waiting in this browser, or null when there is none to go on with. */
export function savedStoryTurn(): number | null {
  try {
    const { game } = JSON.parse(browserStorage.getItem(STORY_SAVE) ?? '{}') as {
      game?: { turn: number; isOver: boolean };
    };
    return game && !game.isOver ? game.turn : null;
  } catch {
    return null;
  }
}
