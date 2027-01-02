import { canChooseEventOption } from '../events.js';
import { CAREER_STAGE } from '../constants.js';
import { careerStage, openOffices } from '../elections.js';
import { needsSection } from '../politics/section.js';
import { presidentialCard, presidentialDecisionError } from '../presidency.js';
import { conquestActionError } from '../rules.js';
import { createConquestGame } from '../setup.js';
import { createRng } from '../../utils.js';
import type { ConquestAction, ConquestOptions, ConquestState, PresidentialDecision } from '../types.js';
import { worldActionError } from './actions.js';
import type { WorldAction } from './actions.js';
import { actsHere } from './acts.js';
import { ATOM_MOVES } from './atom/orders.js';
import { currentWorldCard, worldOptionError, worldOptions } from './cards/index.js';
import { commandsUnit, raisableTypes } from './command.js';
import { BILLS } from './congress.js';
import { DECREES } from './decrees.js';
import { DIPLOMACY } from './diplomacy.js';
import { BORDERING_NATIONS, capitalCell, foreignCityCell } from './grid.js';
import { heroReach } from './hero.js';
import { GROUP_KINDS, ZONES, zonesOf } from './group.js';
import { NATIONS } from './nations.js';
import { applyStoryMove } from './moves.js';
import type { StoryMove } from './moves.js';
import { openTechnologies } from './tech.js';

/** A step taken in a simulated game, with the state it left and the move that made it. */
export type Watcher = (state: ConquestState, step: string, move: StoryMove) => void;

function play(
  state: ConquestState,
  move: StoryMove,
  watch: Watcher,
  step: string = move.type,
): ConquestState {
  const next = applyStoryMove(state, move);
  if (next !== state) watch(next, step, move);
  return next;
}

const pick = <T>(items: readonly T[], luck: number): T => items[Math.floor(luck * items.length)]!;

export function answerCards(
  state: ConquestState,
  rng: () => number,
  watch: Watcher,
  avoid: readonly string[] = [],
): ConquestState {
  let next = state;
  for (let guard = 0; guard < 12; guard++) {
    const card = currentWorldCard(next);
    if (!card) break;
    const open = worldOptions(next, card)
      .map((option, choice) => ({ id: option.id, choice }))
      .filter(({ choice }) => !worldOptionError(next, choice));
    const wanted = open.filter(({ id }) => !avoid.includes(id));
    if (!open.length) throw new Error(`No way out of ${card.id}`);
    const { id, choice } = pick(wanted.length ? wanted : open, rng());
    next = play(next, { type: 'answer', choice }, watch, `card:${card.id}:${id}`);
  }
  if (next.pendingEvent) {
    const cardId = next.pendingEvent.cardId;
    const first = rng() < 0.5 ? 0 : 1;
    const choice = ([first, first ? 0 : 1] as const).find((option) => canChooseEventOption(next, option));
    const answer =
      choice === undefined ? ({ type: 'pass_event' } as const) : ({ type: 'resolve_event', choice } as const);
    next = play(next, answer, watch, `event:${cardId}`);
  }
  const national = presidentialCard(next);
  if (!national) return next;
  const decisions: PresidentialDecision[] = [
    { choice: rng() < 0.5 ? 0 : 1 },
    { choice: 0 },
    { choice: 1 },
    { congress: 'vote' },
    { congress: 'withdraw' },
  ];
  const decision = decisions.find((option) => !presidentialDecisionError(next, option));
  return decision ? play(next, { type: 'presidential_decision', decision }, watch) : next;
}

/** What a career politician would do with the action at hand. */
function careerOrders(state: ConquestState): ConquestAction[] {
  const { party, candidacy, path } = state.player;
  const province = state.player.home;
  const upwards = openOffices(state.player).filter((o) => CAREER_STAGE[o] >= careerStage(state.player));
  const target = upwards[state.turn % upwards.length];
  return [
    ...(party ? [] : [{ type: 'join_party', party: 'ucr' } as const]),
    ...(path === 'none' ? [{ type: 'choose_path', path: 'union' } as const] : []),
    ...(needsSection(state) ? [{ type: 'call_internal' } as const] : []),
    ...(target ? [{ type: 'run_for_office', office: target } as const] : []),
    ...(candidacy ? [{ type: 'campaign', province } as const] : []),
    { type: 'militate', province },
    { type: 'fundraise' },
  ];
}

function worldOrders(state: ConquestState, rng: () => number): WorldAction[] {
  const nation = rng() < 0.5 ? pick(NATIONS, rng()).id : pick(['cl', 'br', 'uy', 'us', 'cn', 'gb'], rng());
  const province = pick(Object.keys(state.provinces), rng());
  const type = pick([...raisableTypes(state, province), 'infantry' as const], rng());
  return [
    { type: 'research', tech: pick(openTechnologies(state), rng())?.id ?? '' },
    { type: 'act', act: pick([...actsHere(state), 'meet_people' as const], rng()) },
    { type: 'raise_unit', unit: type, province },
    { type: 'decree', decree: pick(DECREES, rng()) },
    { type: 'diplomacy', nation, move: pick(DIPLOMACY, rng()) },
    { type: 'send_bill', bill: pick(BILLS, rng()).id, lobby: rng() < 0.3 },
    { type: 'found_group', kind: pick(GROUP_KINDS, rng()), name: 'La Prueba' },
    { type: 'atom', move: pick(ATOM_MOVES, rng()), nation: pick(state.world!.wars, rng())?.nation ?? nation },
  ];
}

/** How often the player sets off for another country. */
const ABROAD_TRIPS = 0.12;

function wander(state: ConquestState, rng: () => number, watch: Watcher): ConquestState {
  const reach = [...heroReach(state).keys()];
  if (!reach.length || state.world!.cards.length) return state;
  const luck = rng();
  const to =
    luck < ABROAD_TRIPS
      ? foreignCityCell(pick(BORDERING_NATIONS, rng()))!
      : luck < 0.6
        ? capitalCell(pick(Object.keys(state.provinces), rng()))
        : pick(reach, rng());
  return play(state, { type: 'walk', to }, watch);
}

function moveArmies(state: ConquestState, rng: () => number, watch: Watcher): ConquestState {
  const mine = state.world!.units.filter((unit) => commandsUnit(state, unit)).map(({ id }) => id);
  return mine.reduce((next, id) => {
    const enemies = next.world!.units.filter(
      ({ side }) => side !== next.world!.units.find((u) => u.id === id)?.side,
    );
    const lost = Object.values(next.provinces).filter(
      ({ force }) => force !== (next.player.status === 'resistance' ? 'resistance' : 'state'),
    );
    const held = zonesOf(next, 'resistance');
    const free = next.world!.group ? ZONES.filter((cell) => !held.includes(cell)) : [];
    const goals = [...free, ...enemies.map(({ cell }) => cell), ...lost.map((p) => capitalCell(p.id))];
    if (!goals.length) return next;
    return play(next, { type: 'march_unit', unit: id, to: pick(goals, rng()) }, watch, 'march');
  }, state);
}

function playTurn(state: ConquestState, rng: () => number, watch: Watcher): ConquestState {
  let next = answerCards(state, rng, watch);
  next = answerCards(wander(next, rng, watch), rng, watch);
  next = moveArmies(next, rng, watch);
  for (let guard = 0; guard < 8 && next.actionPoints > 0 && !next.isOver; guard++) {
    const career = careerOrders(next).find((order) => !conquestActionError(next, order));
    const order = worldOrders(next, rng).filter((option) => !worldActionError(next, option));
    const useWorld = order.length > 0 && (!career || rng() < 0.55);
    if (useWorld) next = play(next, pick(order, rng()), watch);
    else if (career) next = play(next, career, watch);
    next = answerCards(next, rng, watch);
  }
  return play(answerCards(next, rng, watch), { type: 'end_turn' }, watch);
}

/** Plays a whole game of the living world with random but legal orders. */
export function simulateWorld(
  seed: number,
  options: Partial<ConquestOptions> = {},
  watch: Watcher = () => {},
  turnsToPlay = options.turnLimit ?? 80,
): ConquestState {
  const rng = createRng(seed ^ 0x5bd1);
  let state = createConquestGame(seed, { playerName: 'Bot', home: '14', world: true, ...options });
  for (let turns = 0; turns < turnsToPlay && !state.isOver; turns++) {
    const before = state.turn;
    state = playTurn(state, rng, watch);
    if (state.turn === before && !state.isOver) throw new Error(`Stuck on turn ${before}`);
  }
  return state;
}
