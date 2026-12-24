import {
  applyStoryMove,
  createConquestGame,
  currentWorldCard,
  newStoryRecord,
  presidentialCard,
  recordStoryMove,
  worldOptions,
} from '@republica/game-engine';
import type {
  ConquestOptions,
  ConquestSave,
  ConquestState,
  StoryMove,
  StoryRecord,
} from '@republica/game-engine';

export const STORY_OPTIONS: ConquestOptions = {
  playerName: 'Ana',
  home: '14',
  character: 'mayor',
  world: true,
  openingCard: true,
};

function nextMoves(game: ConquestState): StoryMove[] {
  const card = currentWorldCard(game);
  if (card) return worldOptions(game, card).map((_, choice) => ({ type: 'answer', choice }));
  if (game.pendingEvent)
    return [
      { type: 'resolve_event', choice: 1 },
      { type: 'resolve_event', choice: 0 },
    ];
  const national = presidentialCard(game);
  if (national)
    return [
      { type: 'presidential_decision', decision: national.isLaw ? { congress: 'vote' } : { choice: 0 } },
    ];
  return [
    { type: 'act', act: 'meet_people' },
    { type: 'militate', province: game.player.home },
    { type: 'end_turn' },
  ];
}

/** Lives an endless game for the given turns and then retires, recording every move. */
export function playStory(
  seed: number,
  ticketId: string,
  { options = STORY_OPTIONS, turns = 6 }: { options?: ConquestOptions; turns?: number } = {},
): Omit<ConquestSave, 'record'> & { record: StoryRecord } {
  let game = createConquestGame(seed, options);
  let record = newStoryRecord(options, ticketId);
  while (!game.isOver) {
    const current = game;
    const isReady = !currentWorldCard(game) && !game.pendingEvent && !presidentialCard(game);
    const candidates: StoryMove[] = isReady && game.turn > turns ? [{ type: 'retire' }] : nextMoves(game);
    const move = candidates.find((option) => applyStoryMove(current, option) !== current)!;
    game = applyStoryMove(game, move);
    record = recordStoryMove(record, move)!;
  }
  return { game, record };
}
