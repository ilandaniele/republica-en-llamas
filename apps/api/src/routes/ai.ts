import { takesOwnAnswer } from '@republica/game-engine';
import { adviceRequest, readActions, readAdvice } from '../ai/advice.js';
import { answerRequest, readVerdict } from '../ai/answer.js';
import { readLanguage, readSituation, readText } from '../ai/input.js';
import { askModel } from '../ai/model.js';
import type { ModelRequest } from '../ai/model.js';
import { callsLeft, refundCall, takeCall } from '../ai/usage.js';
import { sessionUser } from '../auth.js';
import { requireAccount, userEntitlements } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, json, readJsonBody, RequestError } from '../http.js';
import { enforceUserRateLimit } from '../rateLimit.js';

export const AI_ADVICE_MAX_BYTES = 8192;
const AI_ANSWER_MAX_BYTES = 4096;
const MAX_ANSWER = 280;
const MAX_GOAL = 200;
const MAX_CARD = 700;

const hasFullAccess = async ({ env }: RouteContext, userId: string): Promise<boolean> =>
  (await userEntitlements(env.DB, userId)).includes('full_access');

/** The binding and the id of a player who paid for the AI; anyone else is turned away. */
async function openAi(ctx: RouteContext): Promise<{ ai: Ai; userId: string }> {
  const { AI: ai, DB: db } = ctx.env;
  if (!ai) throw new RequestError(503, 'ai_unavailable');
  const { id: userId } = await requireAccount(ctx);
  await enforceUserRateLimit(db, userId, 'ai');
  if (!(await hasFullAccess(ctx, userId))) throw new RequestError(403, 'full_access_required');
  return { ai, userId };
}

async function readBody(ctx: RouteContext, maxBytes: number): Promise<Record<string, unknown>> {
  const body = await readJsonBody(ctx.request, maxBytes);
  if (!isRecord(body)) throw new RequestError(400, 'Invalid body');
  return body;
}

/** Counts the call, makes it and gives it back when the answer is of no use. */
async function consult<T>(
  db: D1Database,
  { ai, userId }: { ai: Ai; userId: string },
  request: ModelRequest,
  read: (answer: unknown) => T | null,
): Promise<T> {
  await takeCall(db, userId);
  const answer = read(await askModel(ai, request));
  if (answer) return answer;
  await refundCall(db, userId);
  throw new RequestError(502, 'ai_bad_output');
}

export async function aiStatus(ctx: RouteContext): Promise<Response> {
  const locked = { available: !!ctx.env.AI, entitled: false, leftToday: 0 };
  if (!ctx.env.AI) return json(locked);
  const user = await sessionUser(ctx.auth, ctx.request);
  if (!user || user.isAnonymous || !(await hasFullAccess(ctx, user.id))) return json(locked);
  return json({ available: true, entitled: true, leftToday: await callsLeft(ctx.env.DB, user.id) });
}

export async function aiAnswer(ctx: RouteContext): Promise<Response> {
  const access = await openAi(ctx);
  const { cardId, card, text, language, state } = await readBody(ctx, AI_ANSWER_MAX_BYTES);
  if (typeof cardId !== 'string' || !takesOwnAnswer(cardId)) throw new RequestError(400, 'Invalid card');
  const request = answerRequest({
    language: readLanguage(language),
    card: readText(card, 'card', MAX_CARD),
    text: readText(text, 'text', MAX_ANSWER),
    situation: readSituation(state),
  });
  return json(await consult(ctx.env.DB, access, request, readVerdict));
}

export async function aiAdvice(ctx: RouteContext): Promise<Response> {
  const access = await openAi(ctx);
  const { goal, language, state, actions: sent } = await readBody(ctx, AI_ADVICE_MAX_BYTES);
  const actions = readActions(sent);
  const request = adviceRequest({
    language: readLanguage(language),
    goal: readText(goal, 'goal', MAX_GOAL),
    situation: readSituation(state),
    actions,
  });
  return json(await consult(ctx.env.DB, access, request, (answer) => readAdvice(answer, actions)));
}
