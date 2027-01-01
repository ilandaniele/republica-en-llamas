import { holdsPresidency, renewPresidentialCard } from '../presidency.js';
import { settleResistance } from '../war.js';
import type { ConquestState } from '../types.js';
import { actError, performAct } from './acts.js';
import type { ActId } from './acts.js';
import { alignFlags } from './armies.js';
import { atomError, conductAtom } from './atom/orders.js';
import type { AtomMove } from './atom/orders.js';
import {
  answerCost,
  answerWorldCard,
  currentWorldCard,
  meetSomeone,
  worldOptionError,
  worldOptions,
} from './cards/index.js';
import {
  columnError,
  commandsUnit,
  formColumn,
  garrisonable,
  joinGarrison,
  raiseError,
  raiseUnit,
} from './command.js';
import type { ColumnType } from './command.js';
import { BILLS, FAITH_BILL, voteBill } from './congress.js';
import { decreeError, signDecree } from './decrees.js';
import { MAX_GROUP_NAME, foundError, foundGroup } from './group.js';
import { conductDiplomacy, diplomacyError } from './diplomacy.js';
import type { Diplomacy } from './diplomacy.js';
import { isCell } from './grid.js';
import { isInside } from './jail.js';
import { canHeroGo, cancelJourney, walkHero } from './hero.js';
import { canMarch, marchUnit } from './march.js';
import { isNation } from './nations.js';
import { answerInOwnWords, ownAnswerError } from './ownAnswer.js';
import type { OwnEffect } from './ownAnswer.js';
import { clearTarget, findUnit, removeUnit, updateWorld } from './state.js';
import { chooseTechnology, openTechnologies } from './tech.js';
import type { WorldError } from './errors.js';
import type { Decree, Faith, FieldUnitType, GroupKind } from './types.js';

export type WorldAction =
  | { type: 'answer'; choice: number }
  | { type: 'own_answer'; effect: OwnEffect }
  | { type: 'walk'; to: number }
  | { type: 'stay' }
  | { type: 'act'; act: ActId }
  | { type: 'march_unit'; unit: number; to: number }
  | { type: 'halt_unit' | 'garrison_unit' | 'disband_unit'; unit: number }
  | { type: 'raise_unit'; unit: FieldUnitType; province: string }
  | { type: 'form_column'; unit: ColumnType; province: string }
  | { type: 'research'; tech: string }
  | { type: 'decree'; decree: Decree }
  | { type: 'diplomacy'; nation: string; move: Diplomacy }
  | { type: 'retire' }
  | { type: 'send_bill'; bill: string; faith?: Faith; lobby?: boolean }
  | { type: 'atom'; move: AtomMove; nation?: string }
  | { type: 'found_group'; kind: GroupKind; name: string };
type ActionOf<T extends WorldAction['type']> = Extract<WorldAction, { type: T }>;

/** Orders that take one of the turn's actions; moving and deploying are free. */
const COSTLY: readonly WorldAction['type'][] = [
  'act',
  'raise_unit',
  'decree',
  'diplomacy',
  'send_bill',
  'atom',
  'found_group',
];
/** What reaches the outside from a cell: orders to one's own people. */
const FROM_INSIDE: readonly WorldAction['type'][] = [
  'answer',
  'own_answer',
  'act',
  'retire',
  'found_group',
  'raise_unit',
  'march_unit',
  'halt_unit',
  'garrison_unit',
  'disband_unit',
];
export const LOBBY_COST = 12;
const LOBBY_PULL = 0.55;
export const BILL_REST = 5;

export const billKey = (bill: string): string => `bill:${bill}`;

function unitError(
  state: ConquestState,
  action: ActionOf<'march_unit' | 'halt_unit' | 'garrison_unit' | 'disband_unit'>,
): WorldError | null {
  const unit = findUnit(state, action.unit);
  if (!unit || !commandsUnit(state, unit)) return 'no_command';
  if (action.type === 'garrison_unit') return garrisonable(state, unit) ? null : 'not_here';
  if (action.type !== 'march_unit') return null;
  if (!isCell(action.to)) return 'bad_cell';
  return canMarch(state, unit, action.to) ? null : 'no_way';
}

export function billError(
  state: ConquestState,
  { bill, faith, lobby }: Omit<ActionOf<'send_bill'>, 'type'>,
): WorldError | null {
  if (!holdsPresidency(state)) return 'not_president';
  if (lobby && state.player.funds < LOBBY_COST) return 'needs_funds';
  if (state.turn - (state.world!.dealt[billKey(bill)] ?? -BILL_REST) < BILL_REST) return 'not_ready';
  if (bill === FAITH_BILL) {
    if (!faith) return 'bad_bill';
    return (state.world!.official ?? 'none') === faith ? 'in_force' : null;
  }
  return BILLS.some(({ id }) => id === bill) ? null : 'bad_bill';
}

export const isGroupName = (name: unknown): name is string =>
  typeof name === 'string' && name.length <= MAX_GROUP_NAME && !!name && name === name.trim();

function orderError(state: ConquestState, action: WorldAction): WorldError | null {
  switch (action.type) {
    case 'walk':
      if (!isCell(action.to)) return 'bad_cell';
      return canHeroGo(state, action.to) ? null : 'no_way';
    case 'stay':
      return state.world!.hero.target === undefined ? 'not_here' : null;
    case 'act':
      return actError(state, action.act);
    case 'raise_unit':
      return raiseError(state, action.unit, action.province);
    case 'form_column':
      return columnError(state, action.unit, action.province);
    case 'research':
      if (!holdsPresidency(state)) return 'not_president';
      return openTechnologies(state).some(({ id }) => id === action.tech) ? null : 'needs_tech';
    case 'decree':
      return decreeError(state, action.decree);
    case 'diplomacy':
      return isNation(action.nation) ? diplomacyError(state, action.nation, action.move) : 'bad_choice';
    case 'send_bill':
      return billError(state, action);
    case 'retire':
      return null;
    case 'atom':
      return atomError(state, action.move, action.nation);
    case 'found_group':
      return isGroupName(action.name) ? foundError(state) : 'bad_name';
    case 'answer':
      return worldOptionError(state, action.choice);
    case 'own_answer':
      return ownAnswerError(state);
    default:
      return unitError(state, action);
  }
}

/** Why an order cannot be given right now, or null when it can. */
export function worldActionError(state: ConquestState, action: WorldAction): WorldError | null {
  if (!state.world) return 'no_world';
  if (state.isOver) return 'game_over';
  const isAnswer = action.type === 'answer' || action.type === 'own_answer';
  if (!isAnswer && (state.world.cards.length || state.pendingEvent)) return 'card_pending';
  if (isInside(state) && !FROM_INSIDE.includes(action.type)) return 'in_jail';
  if (state.actionPoints <= 0 && COSTLY.includes(action.type)) return 'no_action_points';
  return orderError(state, action);
}

function sendBill(state: ConquestState, { bill, faith, lobby }: ActionOf<'send_bill'>): ConquestState {
  const { player, world, turn } = state;
  const paid = lobby ? { ...state, player: { ...player, funds: player.funds - LOBBY_COST } } : state;
  const sent = updateWorld(paid, { dealt: { ...world!.dealt, [billKey(bill)]: turn } });
  return voteBill(sent, { bill, ...(faith && { faith }) }, { everyone: lobby ? LOBBY_PULL : 0 });
}

function walk(state: ConquestState, to: number): ConquestState {
  const walked = walkHero(state, to);
  const canMeet = walked.world!.hero.target === undefined && walked.actionPoints > 0;
  return canMeet ? meetSomeone(walked) : walked;
}

/** Leaving public life closes the game with what was achieved. */
const retire = (state: ConquestState): ConquestState => ({
  ...state,
  player: { ...state.player, status: 'finished' },
  isOver: true,
});

function carryOut(state: ConquestState, action: WorldAction): ConquestState {
  switch (action.type) {
    case 'answer':
      return answerWorldCard(state, action.choice);
    case 'own_answer':
      return answerInOwnWords(state, action.effect);
    case 'retire':
      return retire(state);
    case 'walk':
      return walk(state, action.to);
    case 'stay':
      return cancelJourney(state);
    case 'act':
      return performAct(state, action.act);
    case 'march_unit':
      return marchUnit(state, action.unit, action.to);
    case 'halt_unit':
      return clearTarget(state, action.unit);
    case 'garrison_unit':
      return joinGarrison(state, findUnit(state, action.unit)!);
    case 'disband_unit':
      return removeUnit(state, action.unit);
    case 'raise_unit':
      return raiseUnit(state, action.unit, action.province);
    case 'form_column':
      return formColumn(state, action.unit, action.province);
    case 'research':
      return chooseTechnology(state, action.tech);
    case 'decree':
      return signDecree(state, action.decree);
    case 'diplomacy':
      return conductDiplomacy(state, action.nation, action.move);
    case 'send_bill':
      return sendBill(state, action);
    case 'atom':
      return conductAtom(state, action.move, action.nation);
    case 'found_group':
      return foundGroup(state, action.kind, action.name);
  }
}

/** How many of the turn's actions an order takes. */
function orderCost(state: ConquestState, action: WorldAction): number {
  if (action.type !== 'answer' && action.type !== 'own_answer') return COSTLY.includes(action.type) ? 1 : 0;
  const card = currentWorldCard(state)!;
  return answerCost(card.id, action.type === 'answer' ? worldOptions(state, card)[action.choice] : undefined);
}

/** Gives one order in the living world; an order that cannot be given returns the same state. */
export function applyWorldAction(state: ConquestState, action: WorldAction): ConquestState {
  if (worldActionError(state, action)) return state;
  const done = carryOut(updateWorld(state, { scenes: [] }), action);
  const spent = { ...done, actionPoints: done.actionPoints - orderCost(state, action) };
  return renewPresidentialCard(alignFlags(settleResistance(spent)));
}
