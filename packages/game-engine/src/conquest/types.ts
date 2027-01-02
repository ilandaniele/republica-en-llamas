import type { CongressActionId, SessionStatus, SwingLegislatorId } from '../congressSession.js';
import type { GameOverReason, GameState, ScenarioId } from '../types.js';
import type {
  AllianceTerms,
  ConquestBallot,
  ConquestPolitics,
  PoliticsAction,
  PoliticsLogEntry,
} from './politics/types.js';
import type { SituationId } from './world/beginningsData.js';
import type { ConquestWorld, TodaysWorld, WorldLogEntry } from './world/types.js';

export type ConquestPartyId = 'libertarios' | 'pj' | 'ucr' | 'pro' | 'izquierda' | 'provinciales' | 'player';

export type ConquestOffice =
  'civilian' | 'concejal' | 'intendente' | 'gobernador' | 'diputado' | 'senador' | 'presidente';

export type ConquestForce = 'state' | 'rebels' | 'foreign' | 'resistance';

/** Kinds of troops, each with its own role in battle and on the streets. */
export type UnitType = 'army' | 'police' | 'gendarmerie' | 'rebels';

export type ForceUnits = Record<UnitType, number>;

export type ConquestStatus = 'active' | 'resistance' | 'dead' | 'eliminated' | 'emigrated' | 'finished';

/** A trade outside politics: a civilian can build a life, not only a career. */
export type ConquestPath =
  | 'none'
  | 'worker'
  | 'business'
  | 'military'
  | 'police'
  | 'spy'
  | 'criminal'
  | 'doctor'
  | 'teacher'
  | 'union'
  | 'journalist'
  | 'athlete'
  | 'influencer';

export type ConquestTrade = Exclude<ConquestPath, 'none'>;

/** A stretch of the player's life in one trade. */
export interface TradeChapter {
  trade: ConquestTrade;
  from: number;
  /** Turn it ended, or null while it lasts. */
  to: number | null;
  /** Highest rank reached. */
  rank: number;
}

/** What a civilian's working life leaves behind. */
export interface ConquestLife {
  chapters: TradeChapter[];
  /** Turn from which the player can change trade. */
  changeReadyAt: number;
  /** Turn from which the trade's own action can be used again. */
  signatureReadyAt: number;
  /** Study centres opened by a teacher, by province id. */
  classrooms: Record<string, number>;
  /** The strike a union leader is running. */
  strike: { province: string; since: number } | null;
  /** Served time: no police, army or intelligence job from then on. */
  convicted: boolean;
}

export type StrikeStep = 'called' | 'lifted' | 'broken';

export type LifeLogEntry =
  | { turn: number; kind: 'trade'; trade: ConquestTrade }
  | { turn: number; kind: 'strike'; province: string; step: StrikeStep }
  | { turn: number; kind: 'expose'; province: string }
  | { turn: number; kind: 'stream'; viral: boolean };

/** Steps of the unrest ladder, from calm streets to open revolt. */
export type UnrestLevel = 'calm' | 'protest' | 'riot' | 'revolt';

/** Warnings a country at peace goes through before war breaks out. */
export type CrisisStage = 'protests' | 'riots' | 'siege';

export type ProtestMethod = 'negotiate' | 'repress';

export type CapitalMove = 'inject' | 'withdraw';

export type NeighbourCountry = 'chile' | 'bolivia' | 'paraguay' | 'brasil';

export type EconomicMeasure =
  | 'raise_rates'
  | 'lower_rates'
  | 'raise_taxes'
  | 'lower_taxes'
  | 'print_money'
  | 'currency_controls'
  | 'subsidies'
  | 'public_works';

export interface EconomyIndicators {
  /** Yearly inflation in %, on the classic scale (-20 to 200). */
  inflation: number;
  /** Pressure on the dollar, 0 to 100: the reverse of the classic currency strength. */
  dollar: number;
  /** Jobless share of the workforce in %, 2 to 40. */
  unemployment: number;
}

/**
 * The national economy of a solo game. While the player is president its inflation and dollar are
 * read from the classic government: always read it through `nationalEconomy`.
 */
export interface ConquestEconomy extends EconomyIndicators {
  /** Currency controls (cepo) in force. */
  controls: boolean;
  /** Turn from which each measure can be used again. */
  readyAt: Partial<Record<EconomicMeasure, number>>;
  /** Delayed effects of past measures. */
  bills: { measure: EconomicMeasure; due: number }[];
}

/**
 * A push on the whole country. Deficit, markets, reserves and approval belong to the classic
 * government, so they only count while the player is president.
 */
export interface NationalEffect extends Partial<EconomyIndicators> {
  deficit?: number;
  markets?: number;
  reserves?: number;
  approval?: number;
  /** Unrest in every state-held province. */
  unrest?: number;
  /** Support for the player's party in every province. */
  support?: number;
}

export interface ConquestProvince {
  id: string;
  weight: number;
  adjacent: readonly string[];
  governor: ConquestPartyId;
  support: Record<ConquestPartyId, number>;
  unrest: number;
  baseUnrest: number;
  force: ConquestForce;
  /** Every troop in the province; `units` sorts them. */
  troops: number;
  /** Missing only in games saved before troops had types. */
  units?: ForceUnits;
}

export interface PlayerParty {
  name: string;
  color: string;
  /** A party of its time that anybody can join, not one somebody founded. */
  isOpen?: true;
}

export interface ConquestPlayer {
  name: string;
  home: string;
  party: ConquestPartyId | null;
  office: ConquestOffice;
  candidacy: ConquestOffice | null;
  /** The highest office ever held; losing a seat does not send a career back to the start. */
  reached?: ConquestOffice;
  allies: ConquestPartyId[];
  funds: number;
  renown: number;
  security: number;
  supplies: number;
  status: ConquestStatus;
  path: ConquestPath;
  /** Standing within the path, 0 to MAX_PATH_RANK. */
  rank: number;
  /** Police attention drawn by crime, 0 to 100. */
  heat: number;
}

export interface ConquestEventChoice {
  funds?: number;
  renown?: number;
  security?: number;
  /** How much it tires or rests the player; only the living world keeps count. */
  energy?: number;
  support?: number;
  unrest?: number;
  supplies?: number;
  heat?: number;
  rank?: number;
  /** Campaign momentum for the next election. */
  momentum?: number;
  /** What it does to the whole country. */
  nation?: NationalEffect;
}

export interface PendingConquestEvent {
  cardId: string;
  province: string;
  /** Effects that already happened when the card was drawn, shown to the player. */
  outcome?: 'survived' | 'killed' | 'uprising';
}

export type ConquestLogEntry =
  | { turn: number; kind: 'election'; office: ConquestOffice; won: boolean; share: number; rival: number }
  | { turn: number; kind: 'reelection'; office: ConquestOffice; won: boolean; share: number; rival: number }
  | {
      turn: number;
      kind: 'battle';
      from: string;
      to: string;
      attacker: ConquestForce;
      won: boolean;
      unit?: UnitType;
    }
  | { turn: number; kind: 'event'; cardId: string; province: string }
  | { turn: number; kind: 'measure' | 'bill' | 'controls_lifted'; measure: EconomicMeasure }
  | { turn: number; kind: 'economy'; shock: 'run' | 'relief' }
  | { turn: number; kind: 'capital'; move: CapitalMove }
  | { turn: number; kind: 'protest'; province: string; method: ProtestMethod; backfired: boolean }
  | { turn: number; kind: 'crisis'; stage: CrisisStage }
  | { turn: number; kind: 'cells_exposed' | 'joined'; province: string }
  | { turn: number; kind: 'rising'; province: string; won: boolean }
  | { turn: number; kind: 'siege_declared' | 'siege_lifted' | 'botched' }
  | { turn: number; kind: 'uprising' | 'restored' | 'assassinated' | 'civil_war' | 'war_outbreak' }
  | { turn: number; kind: 'marched' | 'emigrated' }
  | { turn: number; kind: 'ousted'; reason: GameOverReason }
  | LifeLogEntry
  | LawLogEntry
  | WorldLogEntry
  | PoliticsLogEntry;

/** An answer to the president's classic card: an option, or how to handle a bill in Congress. */
export type PresidentialDecision = { choice: number } | LawDecision;

export type LawConcession = Exclude<CongressActionId, 'decreto'>;

/**
 * Solo games may also sign the bill as a decree, trade one concession for votes, buy undecided legislators,
 * take a lost vote to a popular consultation, or veto a law of the opposition.
 */
export interface LawDecision {
  congress: 'vote' | 'withdraw' | 'decree';
  concession?: LawConcession;
  bought?: SwingLegislatorId[];
  consulta?: true;
  veto?: true;
}

export interface LawLogEntry {
  turn: number;
  kind: 'law';
  cardId: string;
  status: SessionStatus;
  yes: number;
  no: number;
  /** Whether the popular consultation called after losing the vote backed the bill. */
  consulta?: boolean;
}

/** The classic national government run while the player is president. */
export interface ConquestPresidency {
  game: GameState;
  /** The classic card waiting for an answer this turn. */
  cardId: string | null;
  /** Conquest turn the term started. */
  since: number;
}

export interface ConquestOptions {
  playerName: string;
  home: string;
  warMode?: boolean;
  turnLimit?: number;
  electionEvery?: number;
  /** Start in a classic-mode historical scenario: its year, governors and party strength. */
  scenarioId?: ScenarioId;
  /** With a scenario, 'president' starts as that era's sitting president; 'voter' never holds office. */
  startAs?: ConquestStart;
  /** Deals a card before the first turn; a sitting president always has theirs. */
  openingCard?: boolean;
  /** Who the player is, from CONQUEST_CHARACTERS; they bring their own office, trade and means. */
  character?: string;
  /** Plays in the living world, which goes on for as long as the player lives. */
  world?: boolean;
  /** What today's country is already going through, in the living world. */
  situation?: SituationId;
  /** What the real news talked about, for the living world to begin with. */
  today?: TodaysWorld;
}

export type ConquestStart = 'civilian' | 'president' | 'voter';

export interface ConquestHousehold {
  /** Turns in a row the player could not cover the cost of living. */
  unpaidTurns: number;
  /** The last ballot cast, to know whether their candidate governs; null before the first election. */
  voted: ConquestBallot | null;
}

export interface ConquestState {
  version: 1;
  seed: number;
  rngStep: number;
  turn: number;
  /** The last turn; missing in the living world, which goes on for as long as the player lives. */
  turnLimit?: number;
  electionEvery: number;
  warMode: boolean;
  actionPoints: number;
  score: number;
  provinces: Record<string, ConquestProvince>;
  player: ConquestPlayer;
  playerParty: PlayerParty | null;
  /** Online only: parties founded in the lobby, each drawn over the established party slot it replaced. */
  customParties?: Partial<Record<Exclude<ConquestPartyId, 'player'>, PlayerParty>>;
  /** Who the player chose to be; missing in games from before there was a cast. */
  character?: string;
  /** Set when the game started from a historical scenario. */
  scenarioId?: ScenarioId;
  pendingEvent: PendingConquestEvent | null;
  /** Present only while the player is president. */
  presidency?: ConquestPresidency;
  /** Missing in online matches from before every seat shared one. */
  economy?: ConquestEconomy;
  /** Who governs, the campaign and the player's party; missing in older online matches. */
  politics?: ConquestPolitics;
  /** The player's trades so far and what they left behind. */
  life?: ConquestLife;
  /** Voter games only: how the household is coping. */
  household?: ConquestHousehold;
  /** A state of siege is in force. */
  siege?: boolean;
  /** Turns the country has spent on the brink of war; missing while it is calm. */
  crisisTurns?: number;
  /** Secret rebel cells the player has set up; missing when there are none. */
  cells?: number;
  /** No elections before this turn: a government that took the capital by force rules first. */
  electionsFrom?: number;
  /** The living world: the player's figure, armies on the move, other countries. Missing in classic and online games. */
  world?: ConquestWorld;
  /** Online wars only: provinces under a player's army, true for this player's own. */
  held?: Record<string, boolean>;
  log: ConquestLogEntry[];
  isOver: boolean;
}

export type ConquestAction =
  | { type: 'join_party'; party: Exclude<ConquestPartyId, 'player'> }
  | { type: 'found_party'; name: string; color: string }
  | { type: 'militate'; province: string }
  | { type: 'fundraise' }
  | { type: 'alliance'; party: Exclude<ConquestPartyId, 'player'>; terms?: AllianceTerms }
  | { type: 'campaign'; province: string }
  /** Without an office, the next one up. */
  | { type: 'run_for_office'; office?: ConquestOffice }
  | { type: 'hire_security' }
  | { type: 'train_troops'; province: string; unit?: UnitType }
  | { type: 'develop_supplies' }
  | { type: 'move_troops'; from: string; to: string; amount: number; unit?: UnitType }
  | { type: 'civil_war' }
  | { type: 'organize_cell' | 'disband_cells' }
  | { type: 'choose_path'; path: ConquestTrade }
  | { type: 'work' }
  | { type: 'march' | 'volunteer' }
  | { type: 'invest'; province: string }
  | { type: 'spy_on'; province: string }
  | { type: 'signature'; province: string }
  | { type: 'move_capital'; move: CapitalMove }
  | { type: 'economic_measure'; measure: EconomicMeasure }
  | { type: 'state_of_siege'; active: boolean }
  | { type: 'handle_protest'; province: string; method: ProtestMethod; unit?: UnitType }
  | { type: 'public_duty'; province: string }
  | { type: 'resolve_event'; choice: 0 | 1 }
  | { type: 'pass_event' }
  | { type: 'presidential_decision'; decision: PresidentialDecision }
  | PoliticsAction;

export interface BattleSide {
  troops: number;
  modifier: number;
}

export interface BattleResult {
  attackerLeft: number;
  defenderLeft: number;
  clashes: { attackerRoll: number; defenderRoll: number }[];
  attackerWon: boolean;
}
