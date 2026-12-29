import type { AiPartyId } from '../constants.js';
import type { ConquestPartyId } from '../types.js';

/** A presidential ballot: the party of one of the candidates, or blank. */
export type ConquestBallot = ConquestPartyId | 'blank';

/** Where the player's own party stands; each line pleases some regions and annoys others. */
export type PartyLine = 'moderate' | 'popular' | 'liberal' | 'federal';

/** What an ally gets in return: a shared programme, or money every turn. */
export type AllianceTerms = 'program' | 'treasury';

export type PactBreakReason = 'line' | 'vote' | 'funds' | 'defeat' | 'player';

/** The president of an established party who governs while the player does not. */
export interface AiGovernment {
  party: AiPartyId;
  name: string;
}

/** National politics; missing in online matches from before it was shared. */
export interface ConquestPolitics {
  /** Null while the player governs. */
  government: AiGovernment | null;
  /** Each established party's candidate for the next presidential election; empty when it has none. */
  candidates: Record<AiPartyId, string>;
  vote: ConquestBallot | null;
  /** Points each party still loses for the terms it governed. */
  wear: Partial<Record<ConquestPartyId, number>>;
  /** Economic stress the current government received: what voters measure it against. */
  inherited: number;
  /** Points the campaign adds to, or takes from, the player's side in the next election. */
  momentum: number;
  /** The card that comes back for the last vote, and the turn it is due. */
  followUp: { cardId: string; due: number } | null;
  line: PartyLine;
  lineReadyAt: number;
  /** False after losing the party's internal election. */
  leads: boolean;
  /** Turn from which a rival can force an internal election. */
  internalDue: number;
  pacts: Partial<Record<ConquestPartyId, AllianceTerms>>;
  /** The last vote in the local section of an established party; it only counts while the player is in it. */
  section?: { party: ConquestPartyId; chairs: boolean; readyAt: number } | undefined;
  /** The party's candidates and governors in other provinces, by province id. */
  nominees: Record<string, string>;
  /** Online only: the mood as this turn's polls see it, since clients never get the seed behind it. */
  season?: Partial<Record<ConquestPartyId, number>>;
  /** Online only, while votes are counted: points the other players bring to each party. */
  backing?: Partial<Record<ConquestPartyId, number>>;
}

export type PoliticsLogEntry =
  | { turn: number; kind: 'presidential'; party: ConquestPartyId; name: string; share: number }
  | { turn: number; kind: 'interim'; party: ConquestPartyId; name: string }
  | { turn: number; kind: 'debate'; won: boolean }
  | { turn: number; kind: 'internal'; rival: string; won: boolean }
  | { turn: number; kind: 'section'; rival: string; won: boolean }
  | { turn: number; kind: 'left_party'; party: ConquestPartyId; name: string | null }
  | { turn: number; kind: 'line'; line: PartyLine }
  | { turn: number; kind: 'pact_broken'; party: ConquestPartyId; reason: PactBreakReason }
  | { turn: number; kind: 'governor_race'; province: string; name: string; won: boolean };

export type PoliticsAction =
  | { type: 'cast_vote'; ballot: ConquestBallot }
  | { type: 'rally'; province: string }
  | { type: 'buy_ads' }
  | { type: 'set_line'; line: PartyLine }
  | { type: 'call_internal' }
  | { type: 'leave_party' }
  | { type: 'break_alliance'; party: AiPartyId }
  | { type: 'nominate_governor'; province: string };

export type PoliticsActionError =
  | 'politics_off'
  | 'no_vote'
  | 'already_voted'
  | 'bad_ballot'
  | 'no_campaign'
  | 'no_race'
  | 'needs_own_party'
  | 'not_leader'
  | 'already_leader'
  | 'needs_section'
  | 'chairs_section'
  | 'section_cooldown'
  | 'party_in_government'
  | 'bad_line'
  | 'line_cooldown'
  | 'no_pact'
  | 'own_province'
  | 'needs_base'
  | 'has_nominee'
  | 'max_nominees';
