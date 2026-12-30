import { executionContext, getAuth } from './auth.js';
import { cleanupStaleRows } from './cleanup.js';
import { refreshWorldNews } from './news/worldNews.js';
import type { RouteContext } from './context.js';
import type { Env } from './env.js';
import {
  allowedOrigins,
  assertAllowedOrigin,
  checkContentLength,
  errorResponse,
  json,
  withLimitedBody,
  withSecurityHeaders,
} from './http.js';
import { enforceIpRateLimit } from './rateLimit.js';
import { ROOM_LIMITS } from './conquest/limits.js';
import { listAchievements } from './routes/achievements.js';
import { AI_ADVICE_MAX_BYTES, aiAdvice, aiAnswer, aiStatus } from './routes/ai.js';
import {
  CLASSIC_SAVE_BODY_BYTES,
  deleteClassicSave,
  getClassicSave,
  putClassicSave,
} from './routes/classicSaves.js';
import {
  conquestOnlineLeaderboard,
  conquestRooms,
  isConquestRoomPath,
  publicConquestRooms,
} from './routes/conquestRooms.js';
import {
  CONQUEST_RUN_MAX_BYTES,
  conquestLeaderboard,
  startConquest,
  submitConquest,
} from './routes/conquestRuns.js';
import {
  CONQUEST_SAVE_BODY_BYTES,
  deleteConquestSave,
  getConquestSave,
  getConquestSaves,
  putConquestSave,
} from './routes/conquestSaves.js';
import {
  CONQUEST_STORY_MAX_BYTES,
  conquestNews,
  conquestStories,
  submitConquestStory,
} from './routes/conquestStories.js';
import { leaderboard } from './routes/leaderboard.js';
import { createCheckout, stripeWebhook } from './routes/payments.js';
import { redeemCode } from './routes/redeem.js';
import { deleteAccount } from './routes/account.js';
import { createRecoveryCode, getRecoveryCode, recoverPassword } from './routes/recovery.js';
import { claimCode, claimForm, impultiendaWebhook, WEBHOOK_MAX_BYTES } from './routes/store.js';
import { requestWithdrawal, withdrawalForm, withdrawalsPending } from './routes/withdrawal.js';
import { getEntitlements, getProfile, updateProfile, usernameAvailable } from './routes/profile.js';
import { listRuns, startRun, submitRun } from './routes/runs.js';

interface Route {
  handler: (ctx: RouteContext) => Promise<Response>;
  maxBytes?: number;
  ipLimited?: boolean;
  ipBucket?: string;
  /** Requests per minute per IP; the default suits ordinary reads. */
  ipLimit?: number;
}

const DEFAULT_MAX_BYTES = 4096;

const ROUTES: Record<string, Route> = {
  'POST /api/start-run': { handler: startRun, ipLimited: true },
  'POST /api/submit-run': { handler: submitRun, maxBytes: 262_144, ipLimited: true },
  'POST /api/create-checkout': { handler: createCheckout, ipLimited: true },
  'POST /api/redeem': { handler: redeemCode, ipLimited: true },
  'GET /api/recovery-code': { handler: getRecoveryCode, ipLimited: true },
  'POST /api/recovery-code': { handler: createRecoveryCode, ipLimited: true },
  'DELETE /api/account': { handler: deleteAccount, ipLimited: true },
  'POST /api/recover-password': {
    handler: recoverPassword,
    ipLimited: true,
    ipBucket: 'recover-password',
    ipLimit: 5,
  },
  'POST /api/stripe-webhook': { handler: stripeWebhook, maxBytes: 262_144 },
  'POST /api/webhooks/impultienda': { handler: impultiendaWebhook, maxBytes: WEBHOOK_MAX_BYTES },
  'GET /api/store/claim': { handler: claimForm, ipLimited: true },
  'POST /api/store/claim': { handler: claimCode },
  'GET /api/store/withdraw': { handler: withdrawalForm, ipLimited: true },
  'POST /api/store/withdraw': { handler: requestWithdrawal },
  'GET /api/store/withdrawals-pending': { handler: withdrawalsPending, ipLimited: true },
  'GET /api/leaderboard': { handler: leaderboard, ipLimited: true },
  'GET /api/username-available': { handler: usernameAvailable, ipLimited: true },
  'GET /api/profile': { handler: getProfile, ipLimited: true },
  'PATCH /api/profile': { handler: updateProfile, ipLimited: true },
  'GET /api/runs': { handler: listRuns, ipLimited: true },
  'GET /api/achievements': { handler: listAchievements, ipLimited: true },
  'GET /api/entitlements': { handler: getEntitlements, ipLimited: true },
  'GET /api/classic/save': { handler: getClassicSave, ipLimited: true },
  'PUT /api/classic/save': {
    handler: putClassicSave,
    maxBytes: CLASSIC_SAVE_BODY_BYTES,
    ipLimited: true,
  },
  'DELETE /api/classic/save': { handler: deleteClassicSave, ipLimited: true },
  'GET /api/conquest/saves': { handler: getConquestSaves, ipLimited: true },
  'GET /api/conquest/save': { handler: getConquestSave, ipLimited: true },
  'PUT /api/conquest/save': {
    handler: putConquestSave,
    maxBytes: CONQUEST_SAVE_BODY_BYTES,
    ipLimited: true,
  },
  'DELETE /api/conquest/save': { handler: deleteConquestSave, ipLimited: true },
  'POST /api/conquest/start': { handler: startConquest, ipLimited: true },
  'POST /api/conquest/submit': {
    handler: submitConquest,
    maxBytes: CONQUEST_RUN_MAX_BYTES,
    ipLimited: true,
  },
  'POST /api/conquest/stories': {
    handler: submitConquestStory,
    maxBytes: CONQUEST_STORY_MAX_BYTES,
    ipLimited: true,
  },
  'GET /api/conquest/stories': { handler: conquestStories, ipLimited: true },
  'GET /api/conquest/news': { handler: conquestNews, ipLimited: true },
  'GET /api/conquest/leaderboard': { handler: conquestLeaderboard, ipLimited: true },
  'GET /api/conquest/online-leaderboard': { handler: conquestOnlineLeaderboard, ipLimited: true },
  'GET /api/conquest/rooms': { handler: publicConquestRooms, ipLimited: true },
  'GET /api/ai/status': { handler: aiStatus, ipLimited: true },
  'POST /api/ai/answer': { handler: aiAnswer, ipLimited: true },
  'POST /api/ai/advice': { handler: aiAdvice, maxBytes: AI_ADVICE_MAX_BYTES, ipLimited: true },
  'GET /api/health': { handler: health },
};

const CONQUEST_ROOM_ROUTE: Route = {
  handler: conquestRooms,
  maxBytes: ROOM_LIMITS.bodyBytes,
  ipLimited: true,
  ipBucket: 'conquest-rooms',
};

function findRoute(method: string, pathname: string): Route | undefined {
  return ROUTES[`${method} ${pathname}`] ?? (isConquestRoomPath(pathname) ? CONQUEST_ROOM_ROUTE : undefined);
}

const MAX_AUTH_PATH_LENGTH = 64;
const SESSION_PATH = '/api/auth/get-session';

async function health(ctx: RouteContext): Promise<Response> {
  await ctx.env.DB.prepare('select 1').first();
  return json({ ok: true });
}

function assertAllowedWriteOrigin(request: Request, env: Env): void {
  if (request.method !== 'GET')
    assertAllowedOrigin(request, allowedOrigins(env.WEB_URL, env.ALLOWED_ORIGINS));
}

async function handleAuth(request: Request, env: Env, url: URL): Promise<Response> {
  if (url.pathname.length > MAX_AUTH_PATH_LENGTH) return json({ error: 'Not found' }, 404);
  assertAllowedWriteOrigin(request, env);
  await enforceIpRateLimit(env.DB, request, url.pathname === SESSION_PATH ? 'auth-session' : 'auth');
  const auth = getAuth(env);
  return withSecurityHeaders(await auth.handler(await withLimitedBody(request, DEFAULT_MAX_BYTES)));
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  try {
    if (url.pathname.startsWith('/api/auth/')) return await handleAuth(request, env, url);

    const route = findRoute(request.method, url.pathname);
    if (!route) return json({ error: 'Not found' }, 404);
    if (request.method !== 'GET') {
      assertAllowedWriteOrigin(request, env);
      checkContentLength(request, route.maxBytes ?? DEFAULT_MAX_BYTES);
    }
    if (route.ipLimited)
      await enforceIpRateLimit(env.DB, request, route.ipBucket ?? url.pathname, route.ipLimit);
    return await route.handler({
      env,
      request,
      url,
      get auth() {
        return getAuth(env);
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

async function serveHashedAsset(request: Request, env: Env): Promise<Response> {
  const response = await env.ASSETS.fetch(request);
  const isSpaShell = response.headers.get('Content-Type')?.startsWith('text/html') ?? false;
  return isSpaShell ? withSecurityHeaders(new Response('Not found', { status: 404 })) : response;
}

export { ConquestRoom } from './conquest/ConquestRoom.js';
export { StoryReferee } from './conquest/StoryReferee.js';

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/'))
      return executionContext.run(ctx, () => handleApi(request, env, url));
    if (url.pathname.startsWith('/assets/')) return serveHashedAsset(request, env);
    return env.ASSETS.fetch(request);
  },
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(cleanupStaleRows(env.DB).then(() => refreshWorldNews(env.DB)));
  },
} satisfies ExportedHandler<Env>;
