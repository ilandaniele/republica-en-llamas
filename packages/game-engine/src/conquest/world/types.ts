import type { AiPartyId } from '../constants.js';
import type { ConquestForce, ConquestPartyId, NationalEffect } from '../types.js';

export type FieldUnitType =
  | 'infantry'
  | 'armor'
  | 'artillery'
  | 'police'
  | 'gendarmerie'
  | 'rebels'
  | 'warship'
  | 'submarine'
  | 'drone'
  | 'swarm';

/** A column, ship or aircraft standing on one cell of the map. */
export interface FieldUnit {
  id: number;
  type: FieldUnitType;
  /** Who it fights for; the player's own rebels are the resistance. */
  side: ConquestForce;
  cell: number;
  /** 1 to MAX_STRENGTH: what is left of it. */
  strength: number;
  /** Movement points left this turn. */
  moves: number;
  /** It fires or charges once a turn. */
  hasFought: boolean;
  /** Where it keeps heading on its own, turn after turn. */
  target?: number;
  /** The cells it crossed the last time it moved, for the map to replay. */
  trail?: number[];
  /** The country a foreign unit came from. */
  nation?: string;
}

/** The player's figure on the map. */
export interface Hero {
  cell: number;
  moves: number;
  target?: number;
  trail?: number[];
}

export type TechBranch = 'defense' | 'economy' | 'state' | 'science';

export interface Research {
  done: string[];
  current: string | null;
  progress: number;
}

export type Treaty = 'trade' | 'defense' | 'loan' | 'base';

/** How Argentina stands with one country. */
export interface NationTies {
  /** -100 to 100. */
  relation: number;
  /** Rung of the escalation ladder, 0 (calm) to WAR_RUNG. */
  tension: number;
  treaties: Treaty[];
}

export interface War {
  nation: string;
  since: number;
  /** -100 to 100: how the war is going for Argentina. */
  score: number;
}

export type Faith = 'catholic' | 'evangelical' | 'muslim' | 'jewish' | 'other' | 'none';

export type Decree =
  'close_borders' | 'close_airspace' | 'mobilization' | 'curfew' | 'national_address' | 'evacuation';

export type ScarKind = 'bomb' | 'hostages' | 'sabotage' | 'cyber' | 'siege' | 'strike';

/** Something that happened somewhere and still shows on the map. */
export interface Scar {
  kind: ScarKind;
  cell: number;
  until: number;
}

/** A card of the living world waiting for an answer, with what it is about. */
export interface WorldCard {
  id: string;
  cell: number;
  nation?: string;
  faith?: Faith;
  tech?: string;
  bill?: string;
  /** A second country the card names. */
  rival?: string;
}

/** Something the player started that has not been heard of again yet. */
export interface OpenStory extends Pick<WorldCard, 'cell' | 'nation' | 'faith'> {
  /** The card that tells how it went on. */
  card: string;
  since: number;
  due: number;
}

/** What the map shows once, right after it happens. */
export interface WorldScene {
  kind: 'clash' | 'shot' | 'blast' | 'swarm';
  from: number;
  at: number;
}

export type Chamber = 'diputados' | 'senado';

/** How each bloc voted the last bill, for the chamber to be drawn seat by seat. */
export interface VoteCount {
  turn: number;
  bill: string;
  nation?: string;
  faith?: Faith;
  chamber: Chamber;
  blocs: { party: ConquestPartyId; yes: number; no: number; away: number }[];
  yes: number;
  no: number;
  passed: boolean;
}

export interface ConquestWorld {
  hero: Hero;
  /** The player went underground: their people are the resistance and the state hunts them. */
  outlaw: boolean;
  /** Weapons put away for the cause, each arming one band. */
  arms: number;
  chamber: Chamber | null;
  units: FieldUnit[];
  nextUnit: number;
  research: Research;
  /** Only the countries Argentina has a history with; the rest start neutral. */
  nations: Record<string, NationTies>;
  wars: War[];
  /** Percentage of each faith in every province. */
  faiths: Record<string, Record<Faith, number>>;
  /** The official religion, or null in a secular state. */
  official: Faith | null;
  /** Emergency orders in force and the turn each one ends. */
  decrees: Partial<Record<Decree, number>>;
  scars: Scar[];
  cards: WorldCard[];
  /** Missing in games saved before answers had consequences. */
  stories?: OpenStory[];
  vote: VoteCount | null;
  scenes: WorldScene[];
  /** Turn each card was last dealt, so that they do not repeat. */
  dealt: Record<string, number>;
}

export interface BillDefinition {
  id: string;
  /** From -2 (against) to 2 (in favour) by ideology. */
  lean: Record<AiPartyId, number>;
  effect: NationalEffect;
}

export type WorldNews =
  | 'clash_won'
  | 'clash_lost'
  | 'city_taken'
  | 'city_lost'
  | 'dispatched'
  | 'arms_stolen'
  | 'tank_stolen'
  | 'theft_failed'
  | 'sabotaged'
  | 'attack'
  | 'attack_foiled'
  | 'tech_done'
  | 'bill_passed'
  | 'bill_rejected'
  | 'treaty_signed'
  | 'treaty_rejected'
  | 'escalated'
  | 'calmed'
  | 'war_declared'
  | 'peace_signed'
  | 'struck'
  | 'decree'
  | 'faith_official'
  | 'faith_secular'
  | 'went_underground'
  | 'amnesty'
  | 'trained'
  | 'slipped_away'
  | 'ally_joined'
  | 'robbed'
  | 'escaped_thieves'
  | 'wounded'
  | 'murdered';

export interface WorldLogEntry {
  turn: number;
  kind: 'world';
  news: WorldNews;
  province?: string;
  nation?: string;
  unit?: FieldUnitType;
  tech?: string;
  faith?: Faith;
  bill?: string;
  scar?: ScarKind;
  decree?: Decree;
  yes?: number;
  no?: number;
}
