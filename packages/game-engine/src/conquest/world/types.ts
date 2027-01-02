import type { AiPartyId } from '../constants.js';
import type { ConquestForce, ConquestPartyId, NationalEffect } from '../types.js';
import type { CampaignProgress, ChapterId } from './campaign/types.js';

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
  /** Its place among the units like it, from which it takes its name; missing in older games. */
  badge?: number;
}

/** The player's figure on the map. */
export interface Hero {
  cell: number;
  moves: number;
  target?: number;
  trail?: number[];
}

export type TechBranch = 'defense' | 'economy' | 'state' | 'science' | 'atomic';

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
  kind: 'clash' | 'shot' | 'blast' | 'swarm' | 'nuke';
  from: number;
  at: number;
}

/** Two nuclear powers staring each other down. */
export interface Standoff {
  nation: string;
  rival: string;
  /** 1 to MAX_BRINK: how close they are to the button. */
  rung: number;
  since: number;
}

/** Everything that has to do with the bomb, here and in the rest of the world. */
export interface Atom {
  /** How close the world feels to the end, 0 to 100. */
  alarm: number;
  /** Argentina promised not to build one. */
  treaty: boolean;
  /** How far the country's own programme got, 0 to 100, or null without one. */
  progress: number | null;
  /** How much the world knows about it, 0 to 100. */
  suspicion: number;
  tested: boolean;
  warheads: number;
  /** Bombs Argentina dropped on others. */
  used: number;
  /** Countries that got theirs during the game. */
  newcomers: string[];
  standoff: Standoff | null;
  /** A missile in the air: it lands when the turn closes. */
  incoming: { nation: string; cell: number } | null;
  /** Argentine cities that are no more. */
  ruins: number[];
  /** Countries that lost their capital. */
  lost: string[];
  /** Bombs dropped in the whole world. */
  bombs: number;
  /** Soot over the planet, 0 to 100: it hides the sun. */
  soot: number;
  /** Thousands of people. */
  dead: number;
  /** Radiation in each province, 1 to 100; clean ones are missing. */
  fallout: Record<string, number>;
  /** Radiation the player took, 0 to LETHAL_DOSE. */
  dose: number;
  /** Where the player dug a shelter. */
  refuge: number | null;
  /** The player went below ground this turn. */
  isBelow: boolean;
  /** The world already found out about this programme. */
  isExposed?: boolean;
}

export type GroupKind = 'cartel' | 'guerrilla';

/** An armed organisation with a name and the ground it lives from. */
export interface ArmedGroup {
  kind: GroupKind;
  name: string;
  /** Cells of the places it holds; provinces change hands with their capital. */
  zones: number[];
  /** Provinces where it sells and charges for protection without ruling them, 1 to MAX_GRIP. */
  grip?: Record<string, number>;
}

/** The player behind bars. */
export interface Jail {
  /** Turn the sentence ends. */
  until: number;
  /** 0 to 100: what the other inmates think of them. */
  respect: number;
}

/** What an answer or an order does to a sentence. */
export interface JailShift {
  turns?: number;
  respect?: number;
}

/** Fictional movements of the country next door, one for each way of seeing things. */
export type AbroadMovement = 'left' | 'centre' | 'right';

/** Who the player is in a neighbouring country. */
export interface AbroadLife {
  /** 0 to 100: how many people there know and like them. */
  fame: number;
  movement?: AbroadMovement;
  /** 0 to 100: what they have done for that movement. */
  militancy: number;
  /** 0 to 100: how much they bother the authorities; at the top they are thrown out. */
  attention: number;
  isResident?: boolean;
  /** Elected to the council of the city, as far as a foreigner gets. */
  hasSeat?: boolean;
  /** Turn from which the border opens again. */
  bannedUntil?: number;
}

/** What an answer or an act does to the player's name in another country. */
export type AbroadShift = Partial<Pick<AbroadLife, 'fame' | 'militancy' | 'attention'>>;

export type FlashpointKind =
  | 'oil_shock'
  | 'trade_war'
  | 'border_clash'
  | 'coup'
  | 'debt_crisis'
  | 'epidemic'
  | 'bad_harvest'
  | 'canal_block';

/** Trouble somewhere else in the world, which reaches Argentina through the newspaper and the prices. */
export interface Flashpoint {
  kind: FlashpointKind;
  nation: string;
  rival?: string;
  /** 1 to MAX_STAGE: how bad it got. */
  stage: number;
  since: number;
  /** It came from the real news of the day the game began. */
  real?: true;
}

/** A trouble the real news of a day talked about. */
export type RealTopic = Pick<Flashpoint, 'kind' | 'nation' | 'rival'>;

export interface TodaysWorld {
  /** ISO date of the news. */
  day: string;
  topics: RealTopic[];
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
  /** Missing in games saved before the bomb existed in the game. */
  atom?: Atom;
  /** The organisation the player leads, if any. */
  group?: ArmedGroup;
  /** The one the computer raises against the state. */
  rival?: ArmedGroup;
  /** Missing in games saved before the rest of the world had its own troubles. */
  flashpoints?: Flashpoint[];
  /** The real news the game began with, and what of it has not happened here yet. */
  today?: TodaysWorld;
  /** 0 to 100: what the player has left to give; missing while they are rested. */
  energy?: number;
  /** The player pays for guards of their own. */
  hasGuards?: true;
  /** What the player owes; missing when nothing. */
  debt?: number;
  /** Missing while the player is free. */
  jail?: Jail;
  /** What the player is in each neighbouring country; missing for whoever never left. */
  abroad?: Record<string, AbroadLife>;
  /** Missing until the first goal is met. */
  campaign?: CampaignProgress;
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
  | 'chapter_done'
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
  | 'murdered'
  | 'treaty_left'
  | 'treaty_joined'
  | 'atom_started'
  | 'atom_exposed'
  | 'atom_raided'
  | 'atom_accident'
  | 'atom_tested'
  | 'atom_fizzled'
  | 'atom_dismantled'
  | 'nation_armed'
  | 'brink'
  | 'brink_over'
  | 'capital_lost'
  | 'missile_launched'
  | 'missile_stopped'
  | 'city_erased'
  | 'winter_began'
  | 'winter_over'
  | 'vaporized'
  | 'irradiated'
  | 'starved'
  | 'group_founded'
  | 'zone_taken'
  | 'zone_lost'
  | 'zone_refused'
  | 'zone_freed'
  | 'rival_zone'
  | 'rival_rises'
  | 'rival_over'
  | 'gang_seen'
  | 'gang_deeper'
  | 'gang_weaker'
  | 'gang_gone'
  | 'protection_paid'
  | 'in_debt'
  | 'debt_paid'
  | 'heist_done'
  | 'jailed'
  | 'released'
  | 'broke_out'
  | 'break_failed'
  | 'flash_began'
  | 'flash_worse'
  | 'flash_over'
  | 'abroad_joined'
  | 'abroad_referent'
  | 'abroad_leader'
  | 'abroad_resident'
  | 'abroad_elected'
  | 'abroad_lost'
  | 'abroad_seat_lost'
  | 'abroad_expelled'
  | 'state_visit';

export interface WorldLogEntry {
  turn: number;
  kind: 'world';
  news: WorldNews;
  province?: string;
  nation?: string;
  rival?: string;
  unit?: FieldUnitType;
  /** Side and number of that unit, which give it a name. */
  flag?: FieldUnit['side'];
  badge?: number;
  tech?: string;
  faith?: Faith;
  bill?: string;
  scar?: ScarKind;
  decree?: Decree;
  flash?: FlashpointKind;
  stage?: number;
  chapter?: ChapterId;
  yes?: number;
  no?: number;
}
