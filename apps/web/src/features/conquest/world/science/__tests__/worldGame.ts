import { createConquestGame } from '@republica/game-engine';
import type { ConquestOptions, ConquestState, ConquestWorld, ScenarioId } from '@republica/game-engine';

function newGame(options: Partial<ConquestOptions>): ConquestState {
  const game = createConquestGame(1, { playerName: 'Vera', home: '14', world: true, ...options });
  return {
    ...game,
    pendingEvent: null,
    ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
    world: { ...game.world!, cards: [] },
  };
}

/** A game of the living world with nothing waiting for an answer. */
export const civilianGame = () => newGame({});
export const eraGame = (scenarioId: ScenarioId) => newGame({ home: '02', scenarioId, startAs: 'president' });
export const presidentGame = () => eraGame('libertad_avanza_2023');

export const withWorldPart = (game: ConquestState, part: Partial<ConquestWorld>): ConquestState => ({
  ...game,
  world: { ...game.world!, ...part },
});
