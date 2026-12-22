import { isDecreeAllowed, lawInitiative, resolveCongressSession } from '../congressSession.js';
import type { CongressDecisions, CongressOutcome, SwingLegislatorId } from '../congressSession.js';
import type { EventCard, GameState } from '../types.js';
import type { LawConcession, LawDecision, LawLogEntry } from './types.js';

export const LAW_ROUTES: readonly LawDecision['congress'][] = ['vote', 'withdraw', 'decree'];

/** What the government can trade for votes; ruling by decree skips the session. */
export const LAW_CONCESSIONS: readonly LawConcession[] = ['radical', 'presupuesto', 'cadena', 'gobernadores'];

/** An undecided legislator votes with their whole bloc. */
export const LEGISLATOR_BLOC = { diputados: 2, senado: 1 } as const;

function isBroken(card: EventCard, decision: LawDecision): boolean {
  const { congress, concession, bought, consulta, veto } = decision;
  const wantsVotes = !!concession || !!bought || !!consulta;
  if (congress !== 'vote' && wantsVotes) return true;
  if (lawInitiative(card) === 'opposition') return congress !== 'vote' || wantsVotes;
  return !!veto || (congress === 'decree' && !isDecreeAllowed(card));
}

/** Adds the undecided legislators bought in a close vote; null when one of them is not for sale. */
function withBought(
  game: GameState,
  card: EventCard,
  session: CongressDecisions,
  bought: readonly SwingLegislatorId[],
): CongressDecisions | null {
  const { swingCandidates } = resolveCongressSession(game, card, session);
  const areForSale =
    bought.length > 0 &&
    new Set(bought).size === bought.length &&
    bought.every((id) => swingCandidates.includes(id));
  if (!areForSale) return null;
  return {
    ...session,
    swingChoices: swingCandidates.map((id) => (bought.includes(id) ? 'accept' : 'skip')),
  };
}

function negotiated({ congress, concession }: LawDecision): CongressDecisions['actions'] {
  if (congress === 'decree') return ['decreto'];
  return concession ? [concession] : [];
}

/** The classic session behind a decision, or null when the bill does not allow it. */
export function congressDecisions(
  game: GameState,
  card: EventCard,
  decision: LawDecision,
): CongressDecisions | null {
  if (isBroken(card, decision)) return null;
  const { congress, bought, consulta, veto } = decision;
  const opening: CongressDecisions = {
    actions: negotiated(decision),
    swingChoices: [],
    swingBloc: LEGISLATOR_BLOC,
    withdraw: congress === 'withdraw',
  };
  const session = bought ? withBought(game, card, opening, bought) : opening;
  if (!session || !(veto || consulta)) return session;
  const response = veto ? 'veto' : 'consulta';
  const { responses } = resolveCongressSession(game, card, session);
  return responses.includes(response) ? { ...session, response } : null;
}

/** How a bill ends with a decision: the count shown before the vote is the one that will be cast. */
export function lawSession(game: GameState, card: EventCard, decision: LawDecision): CongressOutcome | null {
  const decisions = congressDecisions(game, card, decision);
  return decisions && resolveCongressSession(game, card, decisions);
}

/** The news of a session, with the count of the last chamber that voted. */
export function lawNews(turn: number, card: EventCard, outcome: CongressOutcome): LawLogEntry {
  const { status, chambers, consulta } = outcome;
  const last = chambers.at(-1);
  return {
    turn,
    kind: 'law',
    cardId: card.id,
    status,
    yes: last?.yes ?? 0,
    no: last?.no ?? 0,
    ...(consulta && { consulta: consulta.won }),
  };
}
