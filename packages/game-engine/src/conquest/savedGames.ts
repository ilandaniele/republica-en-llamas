import type { ConquestOffice, ConquestState } from './types.js';

/** How many games an account keeps at once. */
export const MAX_SAVED_GAMES = 12;

/** What tells a saved game from the others, without loading it. */
export interface SavedGame {
  /** The seed: it never changes while the game is played. */
  id: number;
  name: string;
  turn: number;
  office: ConquestOffice;
  home: string;
  character: string | null;
  scenarioId: string | null;
  isOver: boolean;
}

export function savedGameOf({ seed, turn, isOver, player, character, scenarioId }: ConquestState): SavedGame {
  return {
    id: seed,
    name: player.name,
    turn,
    office: player.office,
    home: player.home,
    character: character ?? null,
    scenarioId: scenarioId ?? null,
    isOver,
  };
}
