import type { ConquestState } from '../types.js';
import { updateWorld } from './state.js';
import type { OpenStory, WorldCard } from './types.js';

export const MAX_STORIES = 8;

/** What the player started and still has to hear about. */
export const openStories = (state: ConquestState): readonly OpenStory[] => state.world?.stories ?? [];

/** Leaves a thread open where a card happened; the same thread does not open twice. */
export function openStory(
  state: ConquestState,
  { cell, nation, faith }: WorldCard,
  { card, turns }: { card: string; turns: number },
): ConquestState {
  const stories = openStories(state);
  if (stories.length >= MAX_STORIES || stories.some((story) => story.card === card)) return state;
  const story: OpenStory = {
    card,
    cell,
    since: state.turn,
    due: state.turn + turns,
    ...(nation && { nation }),
    ...(faith && { faith }),
  };
  return updateWorld(state, { stories: [...stories, story] });
}

export const closeStory = (state: ConquestState, { card }: OpenStory): ConquestState =>
  updateWorld(state, { stories: openStories(state).filter((story) => story.card !== card) });
