import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, json, readJsonBody, RequestError } from '../http.js';
import { verifyPassword } from '../password.js';
import { enforceUserRateLimit } from '../rateLimit.js';

const MAX_PROOF = 320;

const OWNER_SQL = `select u.email, a.password from "user" u
  left join account a on a.userId = u.id and a.providerId = 'credential' where u.id = ?1`;

interface Owner {
  email: string;
  password: string | null;
}

function readProof(body: unknown): string {
  const proof = isRecord(body) ? body.proof : null;
  if (typeof proof !== 'string' || !proof || proof.length > MAX_PROOF)
    throw new RequestError(400, 'Invalid confirmation');
  return proof;
}

/** A password account proves itself with the password; a Google account, by typing its email. */
function ownerConfirms(owner: Owner, proof: string): Promise<boolean> | boolean {
  if (owner.password) return verifyPassword({ hash: owner.password, password: proof });
  return proof.trim().toLowerCase() === owner.email.toLowerCase();
}

export async function deleteAccount(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx);
  await enforceUserRateLimit(ctx.env.DB, user.id, 'delete-account');
  const proof = readProof(await readJsonBody(ctx.request, 1024));
  const owner = await ctx.env.DB.prepare(OWNER_SQL).bind(user.id).first<Owner>();
  if (!owner || !(await ownerConfirms(owner, proof))) throw new RequestError(403, 'Wrong confirmation');
  await ctx.env.DB.prepare('delete from "user" where id = ?1').bind(user.id).run();
  return json({ ok: true });
}
