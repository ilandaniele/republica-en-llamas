import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { json } from '../http.js';
import { requireOwnerProof } from '../ownerProof.js';
import { enforceUserRateLimit } from '../rateLimit.js';

export async function deleteAccount(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx);
  await enforceUserRateLimit(ctx.env.DB, user.id, 'delete-account');
  await requireOwnerProof(ctx, user.id);
  await ctx.env.DB.prepare('delete from "user" where id = ?1').bind(user.id).run();
  return json({ ok: true });
}
