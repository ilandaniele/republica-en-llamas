import { DAY_MS } from './time.js';

/** Longer than any online match lasts. */
const LINK_DAYS = 7;

export const guestLinkCutoff = (now: number): string => new Date(now - LINK_DAYS * DAY_MS).toISOString();

export async function rememberGuest(db: D1Database, guestId: string, userId: string): Promise<void> {
  await db
    .prepare('insert or ignore into guest_links (guest_id, user_id, linked_at) values (?1, ?2, ?3)')
    .bind(guestId, userId, new Date().toISOString())
    .run();
}

/** The guests this account played as before signing in. */
export async function guestsOf(db: D1Database, userId: string): Promise<string[]> {
  const { results } = await db
    .prepare('select guest_id from guest_links where user_id = ?1')
    .bind(userId)
    .all<{ guest_id: string }>();
  return results.map(({ guest_id }) => guest_id);
}
