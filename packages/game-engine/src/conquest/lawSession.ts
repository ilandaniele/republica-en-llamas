import { lawInitiative, resolveCongressSession } from '../congressSession.js';
import type { CongressDecisions, CongressOutcome } from '../congressSession.js';
import type { EventCard, GameState } from '../types.js';
import type { LawConcession, LawDecision, LawLogEntry } from './types.js';

/** What the government can trade for votes; ruling by decree would skip the session. */
export const LAW_CONCESSIONS: readonly LawConcession[] = ['radical', 'presupuesto', 'cadena', 'gobernadores'];

const isBroken = (card: EventCard, { congress, concession, veto }: LawDecision): boolean =>
  lawInitiative(card) === 'opposition'
    ? congress === 'withdraw' || !!concession
    : !!veto || (congress === 'withdraw' && !!concession);

/** The classic session behind a decision, or null when the bill does not allow it. */
export function congressDecisions(
  game: GameState,
  card: EventCard,
  decision: LawDecision,
): CongressDecisions | null {
  if (isBroken(card, decision)) return null;
  const { congress, concession, veto } = decision;
  const session: CongressDecisions = {
    actions: concession ? [concession] : [],
    swingChoices: [],
    withdraw: congress === 'withdraw',
  };
  if (!veto) return session;
  return resolveCongressSession(game, card, session).approved ? { ...session, response: 'veto' } : null;
}

/** How a bill ends with a decision: the count shown before the vote is the one that will be cast. */
export function lawSession(game: GameState, card: EventCard, decision: LawDecision): CongressOutcome | null {
  const decisions = congressDecisions(game, card, decision);
  return decisions && resolveCongressSession(game, card, decisions);
}

/** The news of a session, with the count of the last chamber that voted. */
export function lawNews(turn: number, card: EventCard, { status, chambers }: CongressOutcome): LawLogEntry {
  const last = chambers.at(-1);
  return { turn, kind: 'law', cardId: card.id, status, yes: last?.yes ?? 0, no: last?.no ?? 0 };
}
