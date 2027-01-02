import { isRecord } from '../../runValidation.js';
import { CONQUEST_PARTIES, CONQUEST_PROVINCE_IDS } from '../constants.js';
import { isProvinceId } from '../multiplayer/schema.js';
import { isCount, isOneOf } from '../saveChecks.js';
import { ABROAD_MOVEMENTS, isAbroadCard, isNeighbour } from './abroad/state.js';
import { isAtom } from './atom/validate.js';
import { isCampaign, isChapter } from './campaign/validate.js';
import { STORY_IDS, TECH_CARD, isWorldCardId } from './cards/index.js';
import { CHAMBER_SEATS, FAITH_BILL, TREATY_BILLS, isBill } from './congress.js';
import { DECREES } from './decrees.js';
import { MAX_ENERGY } from './energy.js';
import { FAITHS } from './faith.js';
import { CELL_COUNT, isCell, isSea } from './grid.js';
import { isGroupName } from './actions.js';
import { FLASHPOINTS, FLASHPOINT_KINDS, MAX_STAGE } from './flashpoints.js';
import { MAX_GRIP } from './grip.js';
import { GROUP_KINDS, isZone } from './group.js';
import { MAX_DEBT } from './money.js';
import { WAR_RUNG, isNation } from './nations.js';
import { MAX_UNITS_PER_SIDE } from './state.js';
import { MAX_STORIES } from './stories.js';
import { isTechnology, openTechnologies } from './tech.js';
import { parseTodaysWorld } from './today.js';
import { FIELD_UNITS, MAX_STRENGTH } from './units.js';
import type { ConquestState } from '../types.js';
import type { Chamber, FlashpointKind, VoteCount, WorldNews } from './types.js';

type Json = Record<string, unknown>;

const SIDES = ['state', 'rebels', 'foreign', 'resistance'] as const;
const TREATIES = ['trade', 'defense', 'loan', 'base'] as const;
const CHAMBERS = ['diputados', 'senado'] as const;
const SCAR_KINDS = ['bomb', 'hostages', 'sabotage', 'cyber', 'siege', 'strike'] as const;
const SCENE_KINDS = ['clash', 'shot', 'blast', 'swarm', 'nuke'] as const;
const MAX_MOVES = 200;
const MAX_WARS = 20;
const MAX_LIST = 200;
/** The one card that cannot be told without its second country. */
const RIVAL_CARD = 'bomb_brink';
const EXTRADITION = 'cartel_extradition';
/** Every news the log can hold; a missing one would not compile. */
const NEWS: Record<WorldNews, true> = {
  clash_won: true,
  clash_lost: true,
  city_taken: true,
  city_lost: true,
  dispatched: true,
  arms_stolen: true,
  tank_stolen: true,
  theft_failed: true,
  sabotaged: true,
  attack: true,
  attack_foiled: true,
  tech_done: true,
  bill_passed: true,
  bill_rejected: true,
  treaty_signed: true,
  treaty_rejected: true,
  escalated: true,
  calmed: true,
  war_declared: true,
  peace_signed: true,
  struck: true,
  decree: true,
  faith_official: true,
  faith_secular: true,
  went_underground: true,
  amnesty: true,
  trained: true,
  slipped_away: true,
  ally_joined: true,
  robbed: true,
  escaped_thieves: true,
  wounded: true,
  murdered: true,
  treaty_left: true,
  treaty_joined: true,
  atom_started: true,
  atom_exposed: true,
  atom_raided: true,
  atom_accident: true,
  atom_tested: true,
  atom_fizzled: true,
  atom_dismantled: true,
  nation_armed: true,
  brink: true,
  brink_over: true,
  capital_lost: true,
  missile_launched: true,
  missile_stopped: true,
  city_erased: true,
  winter_began: true,
  winter_over: true,
  vaporized: true,
  irradiated: true,
  starved: true,
  group_founded: true,
  zone_taken: true,
  zone_lost: true,
  zone_refused: true,
  zone_freed: true,
  rival_zone: true,
  rival_rises: true,
  rival_over: true,
  gang_seen: true,
  gang_deeper: true,
  gang_weaker: true,
  gang_gone: true,
  protection_paid: true,
  in_debt: true,
  debt_paid: true,
  heist_done: true,
  jailed: true,
  released: true,
  broke_out: true,
  break_failed: true,
  flash_began: true,
  flash_worse: true,
  flash_over: true,
  chapter_done: true,
  abroad_joined: true,
  abroad_referent: true,
  abroad_leader: true,
  abroad_resident: true,
  abroad_elected: true,
  abroad_lost: true,
  abroad_seat_lost: true,
  abroad_expelled: true,
  state_visit: true,
};

const isMissingOr = (check: (value: unknown) => boolean) => (value: unknown) =>
  value === undefined || check(value);
const isWithin = (min: number, max: number) => (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const isListOf =
  (check: (value: unknown) => boolean, max = MAX_LIST) =>
  (value: unknown) =>
    Array.isArray(value) && value.length <= max && value.every(check);
const isFaith = (value: unknown) => isOneOf(FAITHS, value);
const isGround = (value: unknown) => isCell(value) && !isSea(value);
const isTrail = isMissingOr(isListOf(isCell, CELL_COUNT));
const isTurn = isCount;
const isFlag = (value: unknown) => typeof value === 'boolean';

const isHero = (value: unknown): boolean =>
  isRecord(value) &&
  isGround(value.cell) &&
  isWithin(0, MAX_MOVES)(value.moves) &&
  isMissingOr(isCell)(value.target) &&
  isTrail(value.trail);

function isUnit(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { id, type, side, cell, strength, moves, hasFought, target, trail, nation, badge } = value;
  return (
    isCount(id) &&
    isOneOf(FIELD_UNITS, type) &&
    isOneOf(SIDES, side) &&
    isCell(cell) &&
    isWithin(1, MAX_STRENGTH)(strength) &&
    isWithin(0, MAX_MOVES)(moves) &&
    typeof hasFought === 'boolean' &&
    isMissingOr(isCell)(target) &&
    isTrail(trail) &&
    isMissingOr(isNation)(nation) &&
    isMissingOr(isCount)(badge)
  );
}

const isGrip = (value: unknown): boolean =>
  isRecord(value) &&
  Object.entries(value).every(([id, level]) => isProvinceId(id) && isOneOf([1, 2, MAX_GRIP], level));

const isGroup = (value: unknown): boolean =>
  isRecord(value) &&
  isOneOf(GROUP_KINDS, value.kind) &&
  isGroupName(value.name) &&
  isListOf((cell) => isCell(cell) && isZone(cell as number))(value.zones) &&
  isMissingOr(isGrip)(value.grip);

const isJail = (value: unknown): boolean =>
  isRecord(value) && isTurn(value.until) && isWithin(0, 100)(value.respect);

const isAbroadLife = (value: unknown): boolean =>
  isRecord(value) &&
  isWithin(0, 100)(value.fame) &&
  isWithin(0, 100)(value.militancy) &&
  isWithin(0, 100)(value.attention) &&
  isMissingOr((movement) => isOneOf(ABROAD_MOVEMENTS, movement))(value.movement) &&
  isMissingOr(isFlag)(value.isResident) &&
  isMissingOr(isFlag)(value.hasSeat) &&
  isMissingOr(isTurn)(value.bannedUntil);

const areAbroadLives = (value: unknown): boolean =>
  isRecord(value) &&
  Object.entries(value).every(([nation, life]) => isNeighbour(nation) && isAbroadLife(life));

const isPair = (kind: unknown): boolean => !!FLASHPOINTS[kind as FlashpointKind]?.against;

const isFlashpoint = (value: unknown): boolean =>
  isRecord(value) &&
  isOneOf(FLASHPOINT_KINDS, value.kind) &&
  isNation(value.nation) &&
  (isPair(value.kind) ? isNation(value.rival) : value.rival === undefined) &&
  isOneOf([1, 2, MAX_STAGE], value.stage) &&
  isTurn(value.since) &&
  isMissingOr((real) => real === true)(value.real);

function areUnits(units: unknown, nextUnit: unknown): boolean {
  if (!isCount(nextUnit) || !isListOf(isUnit, MAX_UNITS_PER_SIDE * SIDES.length)(units)) return false;
  const ids = (units as { id: number }[]).map(({ id }) => id);
  return new Set(ids).size === ids.length && ids.every((id) => id < (nextUnit as number));
}

const isResearch = (value: unknown): boolean =>
  isRecord(value) &&
  isListOf(isTechnology)(value.done) &&
  (value.current === null || isTechnology(value.current)) &&
  isWithin(0, 10_000)(value.progress);

const isTies = (value: unknown): boolean =>
  isRecord(value) &&
  isWithin(-100, 100)(value.relation) &&
  isWithin(0, WAR_RUNG)(value.tension) &&
  isListOf((treaty) => isOneOf(TREATIES, treaty), TREATIES.length)(value.treaties);

const areNations = (value: unknown): boolean =>
  isRecord(value) && Object.entries(value).every(([id, ties]) => isNation(id) && isTies(ties));

const isWar = (value: unknown): boolean =>
  isRecord(value) && isNation(value.nation) && isTurn(value.since) && isWithin(-100, 100)(value.score);

const areFaiths = (value: unknown): boolean =>
  isRecord(value) &&
  CONQUEST_PROVINCE_IDS.every((id) => {
    const shares = value[id];
    return isRecord(shares) && FAITHS.every((faith) => isWithin(0, 100)(shares[faith]));
  });

const areTurnsBy = (accepts: (key: string) => boolean) => (value: unknown) =>
  isRecord(value) && Object.entries(value).every(([key, turn]) => accepts(key) && isCount(turn));

const isScar = (value: unknown): boolean =>
  isRecord(value) && isOneOf(SCAR_KINDS, value.kind) && isCell(value.cell) && isTurn(value.until);
const isScene = (value: unknown): boolean =>
  isRecord(value) && isOneOf(SCENE_KINDS, value.kind) && isCell(value.from) && isCell(value.at);

/** A treaty needs its country and an official faith its name, or passing the bill would break the game. */
function isMotion({ bill, nation, faith }: Json): boolean {
  if (!isBill(bill)) return false;
  return (!isOneOf(TREATY_BILLS, bill) || isNation(nation)) && (bill !== FAITH_BILL || isFaith(faith));
}

/** Every card carries what its text and options name, or answering it would break the game. */
function isCard(value: unknown): boolean {
  if (!isRecord(value) || !isWorldCardId(value.id) || !isCell(value.cell)) return false;
  const { id, nation, faith, tech, bill, rival } = value;
  const needsNation = /^(nation|peace|war|bomb|globe|street_flash)_/.test(id) || id === EXTRADITION;
  const needsRival = id === RIVAL_CARD || isPair(id.replace(/^(globe|street_flash)_/, ''));
  return (
    (!isAbroadCard(id) || isNeighbour(nation)) &&
    (needsNation ? isNation(nation) : isMissingOr(isNation)(nation)) &&
    (id.startsWith('faith_') && id !== 'faith_leaders' ? isFaith(faith) : isMissingOr(isFaith)(faith)) &&
    (id === 'bill_vote' ? isMotion(value) : isMissingOr(isBill)(bill)) &&
    isMissingOr(isTechnology)(tech) &&
    (needsRival ? isNation(rival) : isMissingOr(isNation)(rival))
  );
}

/** The cards on the table; the one that picks a technology needs one left to pick. */
const areCards = (value: unknown, world: Json): boolean =>
  isListOf(isCard, 10)(value) &&
  (!(value as { id: string }[]).some(({ id }) => id === TECH_CARD) ||
    openTechnologies({ world } as unknown as ConquestState).length > 0);

/** A story becomes a card on its day, so it has to carry what that card will name. */
const isStory = (value: unknown): boolean =>
  isRecord(value) &&
  isOneOf(STORY_IDS, value.card) &&
  isCard({ ...value, id: value.card }) &&
  isTurn(value.since) &&
  isTurn(value.due);

const isBloc = (value: unknown): boolean =>
  isRecord(value) &&
  isOneOf(CONQUEST_PARTIES, value.party) &&
  [value.yes, value.no, value.away].every(isCount);

/** Every seat of the chamber voted, abstained or stayed away. */
const fillsChamber = (blocs: { yes: number; no: number; away: number }[], chamber: Chamber): boolean =>
  blocs.reduce((sum, { yes, no, away }) => sum + yes + no + away, 0) === CHAMBER_SEATS[chamber];

const isVote = (value: unknown): boolean =>
  isRecord(value) &&
  isTurn(value.turn) &&
  isMotion(value) &&
  isMissingOr(isNation)(value.nation) &&
  isMissingOr(isFaith)(value.faith) &&
  isOneOf(CHAMBERS, value.chamber) &&
  isListOf(isBloc, CONQUEST_PARTIES.length)(value.blocs) &&
  fillsChamber(value.blocs as VoteCount['blocs'], value.chamber as Chamber) &&
  isCount(value.yes) &&
  isCount(value.no) &&
  typeof value.passed === 'boolean';

const CHECKS: Record<string, (value: unknown, world: Json) => boolean> = {
  hero: isHero,
  outlaw: (value) => typeof value === 'boolean',
  arms: isCount,
  chamber: (value) => value === null || isOneOf(CHAMBERS, value),
  units: (value, { nextUnit }) => areUnits(value, nextUnit),
  research: isResearch,
  nations: areNations,
  wars: isListOf(isWar, MAX_WARS),
  faiths: areFaiths,
  official: (value) => value === null || isFaith(value),
  decrees: areTurnsBy((key) => isOneOf(DECREES, key)),
  scars: isListOf(isScar),
  cards: areCards,
  stories: isMissingOr(isListOf(isStory, MAX_STORIES)),
  atom: isMissingOr(isAtom),
  group: isMissingOr(isGroup),
  rival: isMissingOr(isGroup),
  energy: isMissingOr(isWithin(0, MAX_ENERGY)),
  hasGuards: isMissingOr((value) => value === true),
  debt: isMissingOr(isWithin(1, MAX_DEBT)),
  jail: isMissingOr(isJail),
  campaign: isMissingOr(isCampaign),
  abroad: isMissingOr(areAbroadLives),
  flashpoints: isMissingOr(isListOf(isFlashpoint, FLASHPOINT_KINDS.length)),
  today: isMissingOr((value) => parseTodaysWorld(value) !== null),
  vote: (value) => value === null || isVote(value),
  scenes: isListOf(isScene, 20),
  dealt: areTurnsBy(() => true),
};

/** Whether an untrusted living world is safe to play on. */
export const isWorld = (value: unknown): boolean =>
  isRecord(value) && Object.entries(CHECKS).every(([key, check]) => check(value[key], value));

/** A piece of news from the living world, every name in it known. */
export const isWorldEntry = (entry: Json): boolean =>
  isCount(entry.turn) &&
  typeof entry.news === 'string' &&
  Object.hasOwn(NEWS, entry.news) &&
  isMissingOr(isProvinceId)(entry.province) &&
  isMissingOr(isNation)(entry.nation) &&
  isMissingOr(isNation)(entry.rival) &&
  isMissingOr((unit) => isOneOf(FIELD_UNITS, unit))(entry.unit) &&
  isMissingOr((flag) => isOneOf(SIDES, flag))(entry.flag) &&
  isMissingOr(isCount)(entry.badge) &&
  isMissingOr(isTechnology)(entry.tech) &&
  isMissingOr(isFaith)(entry.faith) &&
  isMissingOr(isBill)(entry.bill) &&
  isMissingOr((scar) => isOneOf(SCAR_KINDS, scar))(entry.scar) &&
  isMissingOr((decree) => isOneOf(DECREES, decree))(entry.decree) &&
  isMissingOr((kind) => isOneOf(FLASHPOINT_KINDS, kind))(entry.flash) &&
  isMissingOr(isWithin(1, MAX_STAGE))(entry.stage) &&
  isMissingOr(isChapter)(entry.chapter) &&
  isMissingOr(isCount)(entry.yes) &&
  isMissingOr(isCount)(entry.no);
