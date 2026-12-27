import { shiftNation } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import { stepRng } from '../support.js';
import type { ConquestState, NationalEffect } from '../types.js';
import { atomOf, shiftAtom } from './atom/state.js';
import { nationOf, nationsNow } from './nations.js';
import type { Nation } from './nations.js';
import { dealWorldCard, logWorld, updateWorld } from './state.js';
import type { Flashpoint, FlashpointKind, RealTopic } from './types.js';

export const MAX_STAGE = 3;
const MAX_FLASHPOINTS = 3;
const START_CHANCE = 0.22;
/** Chance a turn that one gets worse or is over; the rest of the time it stays as it is. */
const WORSENS = 0.16;
const ENDS = [0.1, 0.14, 0.24] as const;
const CARD_CHANCE = 0.5;
const CARD_REST = 9;
const NEIGHBOUR_DEGREES = 22;
/** What a war between two armed countries adds to the nuclear alarm. */
const WAR_ALARM = 6;

interface Pattern {
  /** Whether it can start in a country. */
  starts: (nation: Nation) => boolean;
  /** Who it can be against, when it takes two. */
  against?: (nation: Nation, rival: Nation) => boolean;
  /** What reaches Argentina every time it begins or gets worse. */
  effect: NationalEffect;
}

const OIL = ['sa', 'ru', 'ir', 'iq', 'ae', 'kw', 've', 'ng', 'us', 'no', 'kz', 'qa', 'ly', 'dz'];
const GRANARIES = ['us', 'br', 'ua', 'ru', 'au', 'ca', 'fr', 'cn', 'in', 'py', 'uy'];
const CANALS = ['pa', 'eg', 'tr', 'dk', 'sg', 'ye', 'om'];

const isNear = (a: Nation, b: Nation): boolean =>
  Math.hypot(a.lon - b.lon, a.lat - b.lat) <= NEIGHBOUR_DEGREES;

/** The troubles a world can have. Which countries go through them is up to each game. */
export const FLASHPOINTS: Record<FlashpointKind, Pattern> = {
  oil_shock: { starts: ({ id }) => OIL.includes(id), effect: { inflation: 1, reserves: 1 } },
  trade_war: {
    starts: ({ power }) => power >= 6,
    against: (nation, rival) => rival.power >= 5 && rival.lean !== nation.lean,
    effect: { markets: -2, dollar: 1 },
  },
  border_clash: {
    starts: ({ power }) => power >= 2,
    against: (nation, rival) => rival.power >= 2 && isNear(nation, rival),
    effect: { dollar: 1, markets: -1 },
  },
  coup: { starts: ({ power }) => power <= 5, effect: { unrest: 1 } },
  debt_crisis: { starts: ({ power }) => power >= 3 && power <= 7, effect: { markets: -2 } },
  epidemic: { starts: () => true, effect: { unrest: 1, deficit: 1 } },
  bad_harvest: { starts: ({ id }) => GRANARIES.includes(id), effect: { reserves: 2, inflation: 1 } },
  canal_block: { starts: ({ id }) => CANALS.includes(id), effect: { inflation: 1, markets: -1 } },
};
export const FLASHPOINT_KINDS = Object.keys(FLASHPOINTS) as FlashpointKind[];

export const flashpointsOf = (state: ConquestState): readonly Flashpoint[] => state.world?.flashpoints ?? [];

/** The card each trouble brings: one for whoever governs, another for whoever lives through it. */
export const flashpointCard = (kind: FlashpointKind, isPresident: boolean): string =>
  `${isPresident ? 'globe' : 'street_flash'}_${kind}`;

/** One of these countries, the powerful ones more often. */
export const weighNation = (nations: readonly Nation[], luck: number): Nation => {
  let left = luck * nations.reduce((sum, { power }) => sum + power, 0);
  return nations.find(({ power }) => (left -= power) <= 0) ?? nations[0]!;
};

function tell(state: ConquestState, point: Flashpoint, news: 'flash_began' | 'flash_worse' | 'flash_over') {
  const { kind, nation, rival, stage } = point;
  return logWorld(state, news, { flash: kind, nation, stage, ...(rival && { rival }) });
}

/** The news arrives: prices move, and it may end up on the player's table. */
function reach(state: ConquestState, point: Flashpoint, luck: number): ConquestState {
  const { kind, nation, rival, stage } = point;
  const felt = shiftNation(
    tell(state, point, stage === 1 ? 'flash_began' : 'flash_worse'),
    FLASHPOINTS[kind].effect,
  );
  const isWar = kind === 'border_clash' && stage === MAX_STAGE;
  const alarmed = isWar && nationOf(nation).power >= 5 ? shiftAtom(felt, { alarm: WAR_ALARM }) : felt;
  const id = flashpointCard(kind, holdsPresidency(state));
  const isRecent = state.turn - (state.world!.dealt[id] ?? -CARD_REST) < CARD_REST;
  if (luck > CARD_CHANCE || isRecent || alarmed.world!.cards.length > 1) return alarmed;
  return dealWorldCard(alarmed, {
    id,
    cell: state.world!.hero.cell,
    nation,
    ...(rival && { rival }),
  });
}

const isFreeNation = (state: ConquestState, id: string): boolean =>
  !atomOf(state).lost.includes(id) &&
  !flashpointsOf(state).some(({ nation, rival }) => nation === id || rival === id);

/** Whether nothing alike is going on, there or in the same countries. */
export const isFreeTopic = (state: ConquestState, { kind, nation, rival }: RealTopic): boolean =>
  !flashpointsOf(state).some((point) => point.kind === kind) &&
  isFreeNation(state, nation) &&
  (!rival || isFreeNation(state, rival));

function add(state: ConquestState, topic: RealTopic, real: boolean, stage = 1): [ConquestState, Flashpoint] {
  const { kind, nation, rival } = topic;
  const point: Flashpoint = {
    kind,
    nation,
    stage,
    since: state.turn,
    ...(rival && { rival }),
    ...(real && { real }),
  };
  return [updateWorld(state, { flashpoints: [...flashpointsOf(state), point] }), point];
}

/** A topic of the real news begins in the game, and stops waiting. */
function addReal(state: ConquestState, topic: RealTopic): [ConquestState, Flashpoint] {
  const today = state.world!.today!;
  const topics = today.topics.filter((other) => other !== topic);
  return add(updateWorld(state, { today: { ...today, topics } }), topic, true);
}

/** Something that was already going on when the game began: prices know about it. */
export function openTopic(state: ConquestState, topic: RealTopic): ConquestState {
  const [opened, point] = addReal(state, topic);
  return tell(opened, point, 'flash_began');
}

/** A trouble the game was meant to begin with, however far along it is. */
export function openFlashpoint(state: ConquestState, topic: RealTopic, stage: number): ConquestState {
  const [opened, point] = add(state, topic, false, stage);
  return tell(opened, point, 'flash_began');
}

function invent(state: ConquestState, rng: () => number): RealTopic | null {
  const points = flashpointsOf(state);
  const kinds = FLASHPOINT_KINDS.filter((kind) => !points.some((point) => point.kind === kind));
  const kind = kinds[Math.floor(rng() * kinds.length)]!;
  const { starts, against } = FLASHPOINTS[kind];
  const free = nationsNow(state).filter(({ id }) => isFreeNation(state, id));
  const nation = weighNation(free.filter(starts), rng());
  const rivals = against ? free.filter((other) => other.id !== nation.id && against(nation, other)) : [];
  if (against && !rivals.length) return null;
  return { kind, nation: nation.id, ...(against && { rival: weighNation(rivals, rng()).id }) };
}

/** What the real news talked about comes before anything invented. */
function breakOut(state: ConquestState, rng: () => number): ConquestState {
  const topic = state.world!.today?.topics.find((waiting) => isFreeTopic(state, waiting));
  if (topic) return reach(...addReal(state, topic), rng());
  const invented = invent(state, rng);
  return invented ? reach(...add(state, invented, false), rng()) : state;
}

function move(state: ConquestState, point: Flashpoint, rng: () => number): ConquestState {
  const luck = rng();
  const card = rng();
  const others = flashpointsOf(state).filter(({ kind }) => kind !== point.kind);
  if (luck < ENDS[point.stage - 1]!)
    return tell(updateWorld(state, { flashpoints: others }), point, 'flash_over');
  if (luck < 1 - WORSENS || point.stage >= MAX_STAGE) return state;
  const worse = { ...point, stage: point.stage + 1 };
  return reach(updateWorld(state, { flashpoints: [...others, worse] }), worse, card);
}

/** The rest of the world has its own problems: they start, get worse and end without asking anybody here. */
export function runFlashpoints(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const moved = flashpointsOf(rolled).reduce((next, point) => move(next, point, rng), rolled);
  const hasRoom = flashpointsOf(moved).length < MAX_FLASHPOINTS;
  return hasRoom && rng() < START_CHANCE ? breakOut(moved, rng) : moved;
}

/** Someone's help shortens one of them. */
export function easeFlashpoint(state: ConquestState, kind: FlashpointKind): ConquestState {
  const point = flashpointsOf(state).find((other) => other.kind === kind);
  if (!point) return state;
  const others = flashpointsOf(state).filter((other) => other !== point);
  if (point.stage === 1) return tell(updateWorld(state, { flashpoints: others }), point, 'flash_over');
  return updateWorld(state, { flashpoints: [...others, { ...point, stage: point.stage - 1 }] });
}
