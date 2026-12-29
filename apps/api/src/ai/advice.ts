import type { Language } from '@republica/game-engine';
import { isRecord, RequestError } from '../http.js';
import type { Situation } from './input.js';
import type { ModelRequest } from './model.js';
import { fence, rulesFor } from './prompt.js';

const ACTION_ID = /^[a-z_]{1,40}(:[a-z0-9_]{1,40})?$/;
const MAX_ACTIONS = 80;
const MAX_REASON = 400;

export interface AdviceRequest {
  language: Language;
  goal: string;
  actions: string[];
  situation: Situation;
}

export interface Advice {
  action: string;
  reason: string;
}

const GUIDE = [
  'The player has a goal in the game. Pick the one action of the list that helps it most this turn.',
  'The path to power: work or fundraise for money, get renown, join a party, militate for votes, run for office, campaign, win elections from councillor up to president.',
  '"end_turn" is for when nothing else helps.',
  '"action": copied exactly from the list. "reason": one or two short sentences to the player, without ids or code words.',
].join('\n');

export function readActions(value: unknown): string[] {
  const isList = Array.isArray(value) && value.length > 0 && value.length <= MAX_ACTIONS;
  if (!isList || !value.every((id) => typeof id === 'string' && ACTION_ID.test(id)))
    throw new RequestError(400, 'Invalid actions');
  return [...new Set(value as string[])];
}

export const adviceRequest = ({ language, goal, actions, situation }: AdviceRequest): ModelRequest => ({
  name: 'advice',
  system: `${rulesFor(language)}\n${GUIDE}`,
  user: [fence('state', situation), fence('actions', actions.join('\n')), fence('player_text', goal)].join(
    '\n',
  ),
  schema: {
    type: 'object',
    properties: { action: { type: 'string', enum: actions }, reason: { type: 'string' } },
    required: ['action', 'reason'],
    additionalProperties: false,
  },
});

export function readAdvice(value: unknown, actions: readonly string[]): Advice | null {
  if (!isRecord(value)) return null;
  const { action, reason } = value;
  if (typeof action !== 'string' || !actions.includes(action)) return null;
  if (typeof reason !== 'string' || !reason.trim() || reason.length > MAX_REASON) return null;
  return { action, reason: reason.trim() };
}
