import type { EventCard, GameOverReason, ScenarioId } from '../../types.js';
import type { AiPartyId } from '../constants.js';
import type { ConquestBallot, ConquestPolitics } from '../politics/types.js';
import type { ConquestActionError } from '../rules.js';
import type {
  ConquestAction,
  ConquestEconomy,
  ConquestForce,
  ConquestLife,
  ConquestLogEntry,
  ConquestOffice,
  ConquestPlayer,
  ConquestPresidency,
  ConquestProvince,
  ConquestTrade,
  CrisisStage,
  PendingConquestEvent,
  PlayerParty,
  PresidentialDecision,
} from '../types.js';

/** Orders that change which army holds a province, so they follow the rules in war.ts. */
export const MATCH_WAR_ACTION_TYPES = ['move_troops', 'civil_war'] as const;

/** Everything a solo player spends actions on, except joining or founding a party: that is the lobby's. */
export const MATCH_ACTION_TYPES = [
  'militate',
  'fundraise',
  'alliance',
  'campaign',
  'run_for_office',
  'hire_security',
  'choose_path',
  'work',
  'invest',
  'spy_on',
  'signature',
  'public_duty',
  'move_capital',
  'economic_measure',
  'state_of_siege',
  'handle_protest',
  'rally',
  'buy_ads',
  'set_line',
  'call_internal',
  'break_alliance',
  'nominate_governor',
  'organize_cell',
  'disband_cells',
  'train_troops',
  'develop_supplies',
  ...MATCH_WAR_ACTION_TYPES,
] as const;

export type ConquestMatchActionType = (typeof MATCH_ACTION_TYPES)[number];

/** One order of an online plan, checked and played with the solo rules. */
export type ConquestMatchAction = Extract<ConquestAction, { type: ConquestMatchActionType }>;

export type ConquestMatchWarAction = Extract<
  ConquestMatchAction,
  { type: (typeof MATCH_WAR_ACTION_TYPES)[number] }
>;

export type ConquestMatchError =
  ConquestActionError | 'not_seated' | 'seat_inactive' | 'too_many_actions' | 'bad_action' | 'party_taken';

export type EventChoice = 0 | 1;

/** National politics every seat lives in; `government` is null while a seat governs. */
export type ConquestMatchPolitics = Pick<
  ConquestPolitics,
  'government' | 'candidates' | 'wear' | 'inherited' | 'season'
>;

/** A seat's own vote, campaign, party and pacts; private to its owner. */
export type ConquestSeatPolitics = Omit<ConquestPolitics, keyof ConquestMatchPolitics | 'backing'>;

export interface ConquestSeat {
  id: string;
  career: ConquestPlayer & { party: AiPartyId };
  score: number;
  /** Consecutive rounds closed without a submission; at MATCH_AFK_ROUNDS the seat stops blocking rounds. */
  idleRounds: number;
  left: boolean;
  /** Played by the caretaker AI while its player is away; its points are frozen meanwhile. */
  ai?: boolean;
  /** Played by a bot that competes for real: added by the host, or replacing a player who left. */
  bot?: boolean;
  /** Started the match as the scenario's sitting president, an office that pays it less. */
  incumbent?: boolean;
  /** Party founded in the lobby, drawn over the `career.party` slot it replaced. */
  founded?: PlayerParty | null;
  /** This round's event card; only its owner sees it until it is resolved. */
  event?: PendingConquestEvent | null;
  /** The classic national government while this seat is president; private to its owner. */
  presidency?: ConquestPresidency | null;
  /** The seat's trades so far and what they left behind; private to its owner. */
  life?: ConquestLife;
  /** Secret rebel cells; private to its owner. */
  cells?: number;
  politics?: ConquestSeatPolitics;
}

/** Who fought: a seat's army or one of the shared forces. */
export interface BattleSideRef {
  force: ConquestForce;
  seat: string | null;
}

export type ConquestMatchLogEntry =
  | {
      turn: number;
      kind: 'election' | 'reelection';
      seat: string;
      office: ConquestOffice;
      won: boolean;
      share: number;
      rival: number;
    }
  | {
      turn: number;
      kind: 'skipped';
      seat: string;
      action: ConquestMatchActionType;
      error: ConquestMatchError;
    }
  | {
      turn: number;
      kind: 'battle';
      from: string;
      to: string;
      attacker: BattleSideRef;
      defender: BattleSideRef;
      won: boolean;
    }
  | { turn: number; kind: 'event'; seat: string; cardId: string; province: string; choice: EventChoice }
  | { turn: number; kind: 'ousted'; seat: string; reason: GameOverReason }
  | { turn: number; kind: 'war_outbreak' }
  | { turn: number; kind: 'crisis'; stage: CrisisStage }
  | { turn: number; kind: 'economy'; shock: 'run' | 'relief' }
  /** Something the solo chronicle already tells, about one seat or, without one, the whole country. */
  | { turn: number; kind: 'solo'; seat: string | null; entry: ConquestLogEntry }
  | {
      turn: number;
      kind:
        | 'assassinated'
        | 'left'
        | 'uprising'
        | 'restored'
        | 'eliminated'
        | 'ai_takeover'
        | 'ai_return'
        | 'civil_war';
      seat: string;
    };

/** War state: which seat's army holds each province; unlisted provinces belong to the shared forces. */
export interface ConquestMatchWar {
  holders: Record<string, string>;
}

export interface ConquestMatch {
  version: 1;
  seed: number;
  rngStep: number;
  turn: number;
  turnLimit: number;
  electionEvery: number;
  provinces: Record<string, ConquestProvince>;
  seats: ConquestSeat[];
  log: ConquestMatchLogEntry[];
  isOver: boolean;
  winners: string[];
  /** Null (or missing in rooms created before war online) while the country is at peace. */
  war?: ConquestMatchWar | null;
  /** War breaks out if a crisis lasts; missing in matches that agreed to play without war. */
  warOnCrisis?: boolean;
  /** Rounds spent on the brink of war; missing while the country is calm. */
  crisisTurns?: number;
  /**
   * The economy every seat lives in, public. A sitting president's government moves it; missing in
   * matches started before it came online.
   */
  economy?: ConquestEconomy;
  /** Missing, like the economy, in matches started before it came online. */
  politics?: ConquestMatchPolitics;
  /** The sitting president has the country under a state of siege. */
  siege?: boolean;
  /** No elections before this round: a seat that took the capital by force rules first. */
  electionsFrom?: number;
  /** Each seat draws an event card at the end of every round. */
  events?: boolean;
  /** Historical scenario the shared world started from. */
  scenarioId?: ScenarioId;
}

export interface ConquestSeatOptions {
  id: string;
  name: string;
  home: string;
  party: AiPartyId;
  founded?: PlayerParty | null;
  bot?: boolean;
  /** What the seat does for a living; nothing by default. */
  trade?: ConquestTrade | null;
}

export interface ConquestMatchOptions {
  seats: readonly ConquestSeatOptions[];
  turnLimit?: number;
  /** Start at war; otherwise war breaks out only if the country falls apart. */
  warMode?: boolean;
  events?: boolean;
  scenarioId?: ScenarioId;
  /** Seat that plays the scenario's sitting president; without one everybody starts as a civilian. */
  president?: string;
}

/** Actions a seat submits for one round, at most MATCH_ACTIONS_PER_ROUND. */
export type ConquestPlans = Readonly<Record<string, readonly ConquestMatchAction[]>>;

/** Answers to this round's event cards; seats without one get the default answer. */
export type ConquestEventChoices = Readonly<Record<string, EventChoice>>;

/** Answers to this round's classic presidential cards; missing ones take the default (or the AI's). */
export type ConquestPresidentialDecisions = Readonly<Record<string, PresidentialDecision>>;

/** Votes cast in an election round; a seat without one stays at home. */
export type ConquestVotes = Readonly<Record<string, ConquestBallot>>;

/** Everything submitted for one round, by seat. */
export interface ConquestRoundInput {
  plans: ConquestPlans;
  choices: ConquestEventChoices;
  decisions: ConquestPresidentialDecisions;
  votes: ConquestVotes;
}

/** What everyone may see of a seat's national government: no seed and no upcoming cards. */
export interface ConquestPresidencySummary {
  approval: number;
  inflation: number;
  since: number;
}

export type ConquestRoomStatus = 'lobby' | 'playing' | 'finished';

/**
 * Whether a finished match counts for a player's online ranking and, if not, why: the player is a guest,
 * was not there at the end, too few accounts were, or the same accounts played too many that day.
 */
export type ConquestRankingStatus =
  'pending' | 'counted' | 'guest' | 'absent' | 'few_accounts' | 'daily_limit';

export interface ConquestRoomMember {
  seat: string;
  name: string;
  party: AiPartyId | null;
  founded: PlayerParty | null;
  home: string;
  trade: ConquestTrade | null;
  bot: boolean;
  ready: boolean;
  online: boolean;
  submitted: boolean;
}

/** What the server sends one member of an online room; `you` is that member's seat. */
export interface ConquestRoomView {
  code: string;
  status: ConquestRoomStatus;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
  /** The match starts at war instead of waiting for a crisis. */
  warMode: boolean;
  events: boolean;
  scenarioId: ScenarioId | null;
  /** Seat that starts as the scenario's sitting president, if the host gave the role to anyone. */
  president: string | null;
  /** Anyone can find the room in the public list while it waits for players. */
  isPublic: boolean;
  host: string;
  you: string;
  members: ConquestRoomMember[];
  match: ConquestMatch | null;
  plan: ConquestMatchAction[];
  /** Your answer to this round's event card, if you picked one. */
  choice: EventChoice | null;
  /** Your classic presidential card this round, while you are president. */
  presidentialCard: EventCard | null;
  /** Your answer to it, if you picked one. */
  decision: PresidentialDecision | null;
  /** Your ballot in an election round, if you filled one in. */
  vote: ConquestBallot | null;
  /** Public summary of each sitting president's national government, by seat. */
  nations: Record<string, ConquestPresidencySummary>;
  /** What the match meant for your ranking, once it is over. */
  ranking: ConquestRankingStatus | null;
  deadline: number | null;
  now: number;
}

/** A public room waiting for players, as anyone sees it in the list. */
export interface ConquestPublicRoom {
  code: string;
  /** The host's display name, or null when it does not meet the rules for public names. */
  host: string | null;
  scenarioId: ScenarioId | null;
  warMode: boolean;
  /** People in the room; bots give up their seat to whoever joins. */
  players: number;
  maxPlayers: number;
  /** Seconds since the room opened. */
  openedAgo: number;
}

export type ConquestRoomMessage = { type: 'room'; room: ConquestRoomView } | { type: 'error'; error: string };
