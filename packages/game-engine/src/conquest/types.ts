import type { GameOverReason, GameState, ScenarioId } from '../types.js';

export type ConquestPartyId = 'libertarios' | 'pj' | 'ucr' | 'pro' | 'izquierda' | 'provinciales' | 'player';

export type ConquestOffice =
  'civilian' | 'concejal' | 'intendente' | 'diputado' | 'gobernador' | 'presidente';

export type ConquestForce = 'state' | 'rebels' | 'foreign' | 'resistance';

export type ConquestStatus = 'active' | 'resistance' | 'dead' | 'eliminated' | 'finished';

/** A trade outside politics: a civilian can build a life, not only a career. */
export type ConquestPath = 'none' | 'worker' | 'business' | 'military' | 'police' | 'spy' | 'criminal';

export type ConquestTrade = Exclude<ConquestPath, 'none'>;

export interface ConquestProvince {
  id: string;
  weight: number;
  adjacent: readonly string[];
  governor: ConquestPartyId;
  support: Record<ConquestPartyId, number>;
  unrest: number;
  baseUnrest: number;
  force: ConquestForce;
  troops: number;
}

export interface PlayerParty {
  name: string;
  color: string;
}

export interface ConquestPlayer {
  name: string;
  home: string;
  party: ConquestPartyId | null;
  office: ConquestOffice;
  candidacy: ConquestOffice | null;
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
  support?: number;
  unrest?: number;
  supplies?: number;
  heat?: number;
  rank?: number;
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
  | { turn: number; kind: 'battle'; from: string; to: string; attacker: ConquestForce; won: boolean }
  | { turn: number; kind: 'event'; cardId: string; province: string }
  | { turn: number; kind: 'uprising' | 'restored' | 'assassinated' | 'civil_war' | 'war_outbreak' }
  | { turn: number; kind: 'ousted'; reason: GameOverReason };

/** An answer to the president's classic card: an option, or how to handle a bill in Congress. */
export type PresidentialDecision = { choice: number } | { congress: 'vote' | 'withdraw' };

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
  /** With a scenario, 'president' starts as that era's sitting president. */
  startAs?: ConquestStart;
}

export type ConquestStart = 'civilian' | 'president';

export interface ConquestState {
  version: 1;
  seed: number;
  rngStep: number;
  turn: number;
  turnLimit: number;
  electionEvery: number;
  warMode: boolean;
  actionPoints: number;
  score: number;
  provinces: Record<string, ConquestProvince>;
  player: ConquestPlayer;
  playerParty: PlayerParty | null;
  /** Online only: parties founded in the lobby, each drawn over the established party slot it replaced. */
  customParties?: Partial<Record<Exclude<ConquestPartyId, 'player'>, PlayerParty>>;
  /** Set when the game started from a historical scenario. */
  scenarioId?: ScenarioId;
  pendingEvent: PendingConquestEvent | null;
  /** Present only while the player is president. */
  presidency?: ConquestPresidency;
  log: ConquestLogEntry[];
  isOver: boolean;
}

export type ConquestAction =
  | { type: 'join_party'; party: Exclude<ConquestPartyId, 'player'> }
  | { type: 'found_party'; name: string; color: string }
  | { type: 'militate'; province: string }
  | { type: 'fundraise' }
  | { type: 'alliance'; party: Exclude<ConquestPartyId, 'player'> }
  | { type: 'campaign'; province: string }
  | { type: 'run_for_office' }
  | { type: 'hire_security' }
  | { type: 'train_troops'; province: string }
  | { type: 'develop_supplies' }
  | { type: 'move_troops'; from: string; to: string; amount: number }
  | { type: 'civil_war' }
  | { type: 'choose_path'; path: ConquestTrade }
  | { type: 'work' }
  | { type: 'invest'; province: string }
  | { type: 'spy_on'; province: string }
  | { type: 'resolve_event'; choice: 0 | 1 }
  | { type: 'presidential_decision'; decision: PresidentialDecision };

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
