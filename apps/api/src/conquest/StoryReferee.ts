import { replayStory, unpackStoryLog } from '@republica/game-engine';
import type { StorySetup, TodaysWorld } from '@republica/game-engine';
import { json } from '../http.js';

/** What the Worker sends once it knows whose game it is and with which seed it began. */
export interface StoryCase {
  seed: number;
  setup: StorySetup;
  moves: unknown;
  /** The real news the game began with. */
  today: TodaysWorld | null;
}

export interface StoryVerdict {
  score: number;
  turns: number;
  status: string;
  bestOffice: string;
}

function judge({ seed, setup, moves, today }: StoryCase): StoryVerdict | null {
  const log = unpackStoryLog(moves);
  if (!log) return null;
  try {
    const { game, bestOffice } = replayStory(seed, setup, log, today ?? undefined);
    return { score: game.score, turns: game.turn, status: game.player.status, bestOffice };
  } catch {
    return null;
  }
}

/**
 * Plays an endless game again to know its real score. It is a Durable Object only for its processor time: up
 * to 30 seconds per request, against the 10 ms of a Worker on the free plan. It stores nothing.
 */
export class StoryReferee implements DurableObject {
  async fetch(request: Request): Promise<Response> {
    const verdict = judge(await request.json());
    return verdict ? json(verdict) : json({ error: 'Invalid run' }, 422);
  }
}
