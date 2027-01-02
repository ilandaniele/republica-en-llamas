import { describe, expect, it } from 'vitest';
import {
  ABROAD_MOVEMENTS,
  ABROAD_RANKS,
  ACTS,
  ATOM_MOVES,
  BILLS,
  BORDERING_NATIONS,
  DECREES,
  DIPLOMACY,
  FAITHS,
  FAITH_BILL,
  FIELD_UNITS,
  LAUNCH_NEEDS,
  PLACES,
  RUNGS,
  STORY_IDS,
  TECHNOLOGIES,
  TECH_CARD,
  TREATY_BILLS,
  FLASHPOINTS,
  FLASHPOINT_KINDS,
  MAX_STAGE,
  WORLD_CARDS,
} from '../../conquest/index.js';
import type {
  ConquestForce,
  FlashpointKind,
  PlaceKind,
  ScarKind,
  Terrain,
  WorldError,
  WorldNews,
} from '../../index.js';
import { en } from '../../i18n/en.js';
import { es } from '../../i18n/es.js';
import {
  CONQUEST_WORLD_CARDS_EN as CARDS_EN,
  CONQUEST_WORLD_CARDS_ES as CARDS_ES,
} from '../../i18n/conquestWorldCards.js';
import {
  CONQUEST_WORLD_NAMES_EN as NAMES_EN,
  CONQUEST_WORLD_NAMES_ES as NAMES_ES,
} from '../../i18n/conquestWorldNames.js';

const MAX_TITLE = 45;
const MAX_BODY = 260;
const MAX_OPTION = 60;

const TEXTS_ES = { ...CARDS_ES, ...NAMES_ES };
const TEXTS_EN = { ...CARDS_EN, ...NAMES_EN };

const placeholders = (text = '') => [...new Set(text.match(/\{\{\w+\}\}/g))].sort();

/** What logWorld passes for each piece of news; the type makes a new one show up here. */
const NEWS_FIELDS: Record<WorldNews, readonly string[]> = {
  chapter_done: ['chapter'],
  group_founded: [],
  zone_taken: ['province'],
  zone_lost: ['province'],
  zone_refused: ['province'],
  zone_freed: ['province'],
  rival_zone: ['province'],
  rival_rises: ['province'],
  rival_over: [],
  gang_seen: ['province'],
  gang_deeper: ['province'],
  gang_weaker: ['province'],
  gang_gone: ['province'],
  protection_paid: ['province'],
  heist_done: ['province'],
  jailed: ['province'],
  released: ['province'],
  broke_out: ['province'],
  break_failed: ['province'],
  in_debt: [],
  debt_paid: [],
  flash_began: ['headline'],
  flash_worse: ['headline'],
  flash_over: ['nation', 'flash'],
  clash_won: ['province', 'unit'],
  clash_lost: ['province', 'unit'],
  city_taken: ['province'],
  city_lost: ['province'],
  dispatched: ['province', 'unit'],
  arms_stolen: ['province'],
  tank_stolen: ['province'],
  theft_failed: ['province'],
  sabotaged: ['province'],
  attack: ['province', 'scar'],
  attack_foiled: ['province'],
  tech_done: ['tech'],
  bill_passed: ['bill', 'yes', 'no'],
  bill_rejected: ['bill', 'yes', 'no'],
  treaty_signed: ['bill', 'nation', 'yes', 'no'],
  treaty_rejected: ['bill', 'nation', 'yes', 'no'],
  escalated: ['nation'],
  calmed: ['nation'],
  war_declared: ['nation'],
  peace_signed: ['nation'],
  struck: ['nation'],
  decree: ['decree'],
  faith_official: ['faith'],
  faith_secular: [],
  went_underground: [],
  amnesty: [],
  trained: ['province'],
  slipped_away: ['province'],
  ally_joined: ['nation'],
  robbed: ['province'],
  escaped_thieves: ['province'],
  wounded: ['province'],
  murdered: ['province'],
  treaty_left: [],
  treaty_joined: [],
  atom_started: [],
  atom_exposed: [],
  atom_raided: ['nation'],
  atom_accident: ['province'],
  atom_tested: ['province'],
  atom_fizzled: ['province'],
  atom_dismantled: [],
  nation_armed: ['nation'],
  brink: ['nation', 'rival'],
  brink_over: ['nation', 'rival'],
  capital_lost: ['nation'],
  missile_launched: ['nation', 'province'],
  missile_stopped: ['province'],
  city_erased: ['province', 'nation'],
  winter_began: [],
  winter_over: [],
  vaporized: ['province'],
  irradiated: ['province'],
  starved: ['province'],
  abroad_joined: ['nation'],
  abroad_referent: ['nation'],
  abroad_leader: ['nation'],
  abroad_resident: ['nation'],
  abroad_elected: ['nation'],
  abroad_lost: ['nation'],
  abroad_seat_lost: ['nation'],
  abroad_expelled: ['nation'],
  state_visit: ['nation'],
};

const ERRORS: Record<WorldError, true> = {
  no_world: true,
  game_over: true,
  card_pending: true,
  no_card: true,
  bad_choice: true,
  no_action_points: true,
  no_command: true,
  no_way: true,
  no_moves: true,
  bad_cell: true,
  needs_funds: true,
  needs_energy: true,
  rested: true,
  needs_tech: true,
  needs_arms: true,
  too_many_units: true,
  arms_full: true,
  thin_garrison: true,
  not_here: true,
  not_president: true,
  already_known: true,
  not_ready: true,
  wrong_rung: true,
  cold_relation: true,
  has_treaty: true,
  no_treaty: true,
  at_war: true,
  not_at_war: true,
  no_reach: true,
  in_force: true,
  unwilling: true,
  bad_bill: true,
  official_office: true,
  no_programme: true,
  no_warhead: true,
  no_reserves: true,
  not_justified: true,
  calm_world: true,
  healthy: true,
  ruined: true,
  guarded: true,
  bad_name: true,
  in_jail: true,
  needs_respect: true,
  needs_movement: true,
  needs_fame: true,
  needs_residency: true,
  needs_leadership: true,
};

const TERRAINS: Record<Terrain, true> = {
  sea: true,
  plain: true,
  woods: true,
  hills: true,
  mountains: true,
  peak: true,
};
const PLACE_KINDS: Record<PlaceKind | 'city', true> = {
  city: true,
  base: true,
  naval: true,
  oil: true,
  university: true,
  port: true,
  shrine: true,
  border: true,
  farm: true,
  mine: true,
};
const SCARS: Record<ScarKind, true> = {
  bomb: true,
  hostages: true,
  sabotage: true,
  cyber: true,
  siege: true,
  strike: true,
};
const SIDES: Record<ConquestForce, true> = { state: true, rebels: true, foreign: true, resistance: true };

const BILL_IDS = [...BILLS.map(({ id }) => id), ...TREATY_BILLS, FAITH_BILL];
const TECH_IDS = TECHNOLOGIES.map(({ id }) => id);
const GROUPS: Record<string, readonly string[]> = {
  news: Object.keys(NEWS_FIELDS),
  unit: FIELD_UNITS,
  unitHint: FIELD_UNITS,
  tech: TECH_IDS,
  techHint: TECH_IDS,
  branch: [...new Set(TECHNOLOGIES.map(({ branch }) => branch))],
  bill: BILL_IDS,
  billHint: BILL_IDS,
  decree: DECREES,
  decreeHint: DECREES,
  /** The file of a country names Orthodox Christians, whom the rules count among the others. */
  faith: [...FAITHS, 'orthodox'],
  rung: RUNGS,
  treaty: ['trade', 'defense', 'loan', 'base'],
  diplomacy: DIPLOMACY,
  diplomacyHint: DIPLOMACY,
  act: Object.keys(ACTS),
  actHint: Object.keys(ACTS),
  place: PLACES.map(({ id }) => id),
  placeKind: Object.keys(PLACE_KINDS),
  terrain: Object.keys(TERRAINS),
  scar: Object.keys(SCARS),
  side: Object.keys(SIDES),
  chamber: ['diputados', 'senado'],
  atom: ATOM_MOVES,
  atomHint: ATOM_MOVES,
  launchNeed: LAUNCH_NEEDS,
  error: Object.keys(ERRORS),
  movement: BORDERING_NATIONS.flatMap((id) => ABROAD_MOVEMENTS.map((movement) => `${id}_${movement}`)),
  abroadRank: ABROAD_RANKS,
  flash: FLASHPOINT_KINDS,
  flashEffect: FLASHPOINT_KINDS,
  headline: FLASHPOINT_KINDS.flatMap((kind) => [1, 2, MAX_STAGE].map((stage) => `${kind}_${stage}`)),
};

const CARDS = [...WORLD_CARDS, { id: TECH_CARD, options: [] }];
const CARD_KEYS = CARDS.flatMap(({ id, options }) => [
  `conquest.world.card.${id}.title`,
  `conquest.world.card.${id}.body`,
  ...options.map((option) => `conquest.world.card.${id}.option.${option.id}`),
  ...(STORY_IDS.includes(id) ? [`conquest.world.card.${id}.story`] : []),
]);
const NAME_KEYS = [
  'conquest.error.field_units',
  ...Object.entries(GROUPS).flatMap(([group, ids]) => ids.map((id) => `conquest.world.${group}.${id}`)),
];

const NATION_CARDS = ['cartel_extradition', 'guerrilla_foreign_friend'];

/** The names a card may use, by what the engine puts on it. */
function allowedNames(cardId: string): string[] {
  if (cardId === 'abroad_join') return ['{{nation}}', '{{left}}', '{{centre}}', '{{right}}', '{{place}}'];
  if (cardId === 'nation_asks_strike') return ['{{nation}}', '{{rival}}', '{{place}}'];
  if (cardId === 'bomb_brink') return ['{{nation}}', '{{rival}}'];
  if (/^(globe|street_flash)_/.test(cardId)) {
    const { against } = FLASHPOINTS[cardId.replace(/^(globe|street_flash)_/, '') as FlashpointKind];
    return ['{{nation}}', '{{place}}', ...(against ? ['{{rival}}'] : [])];
  }
  if (/^(nation|peace|war|bomb|abroad)_/.test(cardId) || NATION_CARDS.includes(cardId))
    return ['{{nation}}', '{{place}}'];
  if (cardId.startsWith('faith_') && cardId !== 'faith_leaders') return ['{{faith}}', '{{place}}'];
  return cardId === 'bill_vote' ? ['{{bill}}'] : ['{{place}}'];
}

describe.each([
  ['es', es, CARDS_ES, NAMES_ES],
  ['en', en, CARDS_EN, NAMES_EN],
] as const)('texts of the living world in %s', (_language, all, cards, names) => {
  it('covers every card and option, and nothing else', () => {
    expect(Object.keys(cards).sort()).toEqual([...CARD_KEYS].sort());
  });

  it('covers every name and hint, and nothing else', () => {
    expect(Object.keys(names).sort()).toEqual([...NAME_KEYS].sort());
  });

  it('reaches the dictionary the game reads', () => {
    expect([...CARD_KEYS, ...NAME_KEYS].filter((key) => !all[key]?.trim())).toEqual([]);
  });

  it('fits titles, bodies and options on a card', () => {
    const limitOf = (key: string) =>
      /\.(title|story)$/.test(key) ? MAX_TITLE : key.endsWith('.body') ? MAX_BODY : MAX_OPTION;
    expect(Object.entries(cards).filter(([key, text]) => text.length > limitOf(key))).toEqual([]);
  });

  it('only names what each card carries', () => {
    const wrong = CARDS.flatMap(({ id }) =>
      Object.entries(cards)
        .filter(([key]) => key.startsWith(`conquest.world.card.${id}.`))
        .filter(([, text]) => placeholders(text).some((name) => !allowedNames(id).includes(name))),
    );
    expect(wrong).toEqual([]);
  });

  it('only names what each piece of news carries', () => {
    const used = Object.keys(NEWS_FIELDS).map((id) => placeholders(names[`conquest.world.news.${id}`]));
    const given = Object.values(NEWS_FIELDS).map((fields) =>
      ['turn', ...fields].map((field) => `{{${field}}}`).sort(),
    );
    expect(used).toEqual(given);
  });
});

describe('both languages of the living world', () => {
  it('use the same placeholders', () => {
    const different = Object.keys(TEXTS_ES).filter(
      (key) => placeholders(TEXTS_ES[key]).join() !== placeholders(TEXTS_EN[key]).join(),
    );
    expect(different).toEqual([]);
  });

  it('keep the Spanish free of em dashes', () => {
    expect(Object.values(TEXTS_ES).filter((text) => text.includes('—'))).toEqual([]);
  });
});
