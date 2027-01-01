import type { RouteContext } from './context.js';
import { isRecord, readJsonBody, RequestError } from './http.js';
import { verifyPassword } from './password.js';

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

/** An open session is not enough for what cannot be undone: whoever asks proves the account is theirs. */
export async function requireOwnerProof(ctx: RouteContext, userId: string): Promise<void> {
  const proof = readProof(await readJsonBody(ctx.request, 1024));
  const owner = await ctx.env.DB.prepare(OWNER_SQL).bind(userId).first<Owner>();
  if (!owner || !(await ownerConfirms(owner, proof))) throw new RequestError(403, 'Wrong confirmation');
}
