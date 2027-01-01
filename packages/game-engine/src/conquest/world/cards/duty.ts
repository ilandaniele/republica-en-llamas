import { ROBBERY_CARD } from '../robbery.js';
import { AFFAIR_CARDS } from './affairs.js';
import { ATOM_CARDS } from './atom/index.js';
import { CRISIS_CARDS } from './crises.js';
import { GLOBE_CARDS } from './globe.js';
import { ABROAD_TURNING_POINTS } from './moments/abroad.js';
import { FIELD_MOMENTS } from './moments/field.js';
import { ORGANISATION_MOMENTS } from './moments/organisation.js';
import { JAIL_GATE, PRISON_MOMENTS } from './moments/prison.js';
import { TURF_MOMENTS } from './moments/turf.js';
import { UNDERGROUND_MOMENTS } from './moments/underground.js';
import { URGENT_MOMENTS } from './moments/urgent.js';
import { STORY_CARDS } from './stories.js';
import type { WorldOption } from './types.js';

/** Picking the next project is a card with whatever the tree allows. */
export const TECH_CARD = 'tech_choice';

const PRESSING_DECKS = [
  ABROAD_TURNING_POINTS,
  AFFAIR_CARDS,
  ATOM_CARDS,
  CRISIS_CARDS,
  GLOBE_CARDS,
  FIELD_MOMENTS,
  ORGANISATION_MOMENTS,
  PRISON_MOMENTS,
  TURF_MOMENTS,
  UNDERGROUND_MOMENTS,
  URGENT_MOMENTS,
  STORY_CARDS,
  [JAIL_GATE],
];

/** What happens to the player whether they like it or not. */
const PRESSING: ReadonlySet<string> = new Set([
  ...PRESSING_DECKS.flatMap((deck) => deck.map(({ id }) => id)),
  ROBBERY_CARD,
  TECH_CARD,
  'mayor_blocked_stream',
  'mayor_rubbish_strike',
  'governor_police_camp',
  'governor_dry_river',
  'senator_tied_vote',
  'war_sirens',
  'curfew_check',
  'draft_notice',
  'knock_at_night',
  'crime_wave',
  'photo_from_above',
  'leaked_register',
  'prices_up',
  'rent_abuse',
  'empty_fridge',
  'debt_collector',
  'bank_closing',
  'tax_letter',
  'press_investigation',
  'abroad_papers',
  'abroad_go_home',
]);

/** Cards that have to be answered; that takes none of the turn's actions. */
export const mustAnswer = (cardId: string): boolean => PRESSING.has(cardId);

export const PASS: WorldOption = { id: 'pass' };

/** An answer that changes nothing: only a name, or a name and an effect with nothing in it. */
const isIdle = ({ id: _id, effect = {}, ...rest }: WorldOption): boolean =>
  !Object.keys(rest).length && !Object.keys(effect).length;

/** A card that can wait always has a way of doing nothing. */
export const withPass = (cardId: string, options: readonly WorldOption[]): readonly WorldOption[] =>
  mustAnswer(cardId) || options.some(isIdle) ? options : [...options, PASS];

/** What an answer takes from the turn's actions; one in the player's own words has no option. */
export const answerCost = (cardId: string, option?: WorldOption): number =>
  mustAnswer(cardId) || (option && isIdle(option)) ? 0 : 1;
