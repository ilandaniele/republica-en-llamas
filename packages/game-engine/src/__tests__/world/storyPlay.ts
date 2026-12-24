import { createConquestGame, newStoryRecord, recordStoryMove } from '../../conquest/index.js';
import type { ConquestOptions, ConquestState, StoryRecord } from '../../conquest/index.js';
import { simulateWorld } from '../../conquest/world/simulation.js';

export interface PlayedStory {
  seed: number;
  options: ConquestOptions;
  record: StoryRecord;
  end: ConquestState;
  scores: number[];
}

/** A whole endless game played with random legal orders and recorded as the web does. */
export function playStory(seed: number, choice: Partial<ConquestOptions>): PlayedStory {
  const options = { playerName: 'Vera', home: '14', world: true, openingCard: true, ...choice };
  let record: StoryRecord | null = newStoryRecord(options, 'ticket');
  const scores: number[] = [];
  const end = simulateWorld(seed, options, (state, _step, move) => {
    scores.push(state.score);
    record = record && recordStoryMove(record, move);
  });
  if (!record) throw new Error('A move could not be recorded');
  return { seed, options, record, end, scores };
}

export const freshGame = ({ seed, options }: PlayedStory): ConquestState => createConquestGame(seed, options);
