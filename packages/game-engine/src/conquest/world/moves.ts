import { isRecord } from '../../runValidation.js';
import { applyConquestMove, parseConquestMove } from '../moves.js';
import type { ConquestMove } from '../moves.js';
import { isProvinceId } from '../multiplayer/schema.js';
import { isCount, isOneOf } from '../saveChecks.js';
import type { ConquestState } from '../types.js';
import { applyWorldAction, isGroupName } from './actions.js';
import type { WorldAction } from './actions.js';
import { ACT_IDS } from './acts.js';
import { ATOM_MOVES } from './atom/orders.js';
import { followCampaign } from './campaign/index.js';
import { COLUMN_TYPES } from './command.js';
import { isBill } from './congress.js';
import { DECREES } from './decrees.js';
import { DIPLOMACY } from './diplomacy.js';
import { FAITHS } from './faith.js';
import { isCell } from './grid.js';
import { GROUP_KINDS } from './group.js';
import { isNation } from './nations.js';
import { TECHNOLOGIES } from './tech.js';
import { FIELD_UNITS } from './units.js';

/** Everything a player can do in the endless game: the orders of the world and those of any solo game. */
export type StoryMove = WorldAction | ConquestMove;

/** An answer in the player's own words cannot be replayed, so no record holds it. */
type RecordedAction = Exclude<WorldAction, { type: 'own_answer' }>;

type Check = (value: unknown) => boolean;

const oneOf =
  (options: readonly unknown[]): Check =>
  (value) =>
    isOneOf(options, value);
const optional =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);

const UNIT = { unit: isCount };

/** The fields each order of the world carries, and what they may hold. */
const WORLD_FIELDS: Record<RecordedAction['type'], Record<string, Check>> = {
  answer: { choice: isCount },
  walk: { to: isCell },
  stay: {},
  act: { act: oneOf(ACT_IDS) },
  march_unit: { ...UNIT, to: isCell },
  halt_unit: UNIT,
  garrison_unit: UNIT,
  disband_unit: UNIT,
  raise_unit: { unit: oneOf(FIELD_UNITS), province: isProvinceId },
  form_column: { unit: oneOf(COLUMN_TYPES), province: isProvinceId },
  research: { tech: oneOf(TECHNOLOGIES.map(({ id }) => id)) },
  decree: { decree: oneOf(DECREES) },
  diplomacy: { nation: isNation, move: oneOf(DIPLOMACY) },
  retire: {},
  send_bill: {
    bill: isBill,
    faith: optional(oneOf(FAITHS)),
    lobby: optional((value) => typeof value === 'boolean'),
  },
  atom: { move: oneOf(ATOM_MOVES), nation: optional(isNation) },
  found_group: { kind: oneOf(GROUP_KINDS), name: isGroupName },
};

const isWorldOrder = (type: unknown): type is RecordedAction['type'] =>
  typeof type === 'string' && Object.hasOwn(WORLD_FIELDS, type);

/** Rebuilds an untrusted order of the world from known fields only, or null when it is not one. */
function parseWorldAction(value: Record<string, unknown>): RecordedAction | null {
  const { type } = value;
  if (!isWorldOrder(type)) return null;
  const move: Record<string, unknown> = { type };
  for (const [field, isValid] of Object.entries(WORLD_FIELDS[type])) {
    if (!isValid(value[field])) return null;
    if (value[field] !== undefined) move[field] = value[field];
  }
  return move as RecordedAction;
}

export const parseStoryMove = (value: unknown): StoryMove | null =>
  isRecord(value) ? (parseWorldAction(value) ?? parseConquestMove(value)) : null;

/** The classic moves a long game repeats by the hundred, with the fields each one carries. */
const FREQUENT_FIELDS: Partial<Record<ConquestMove['type'], readonly string[]>> = {
  end_turn: [],
  resolve_event: ['choice'],
  work: [],
  fundraise: [],
  run_for_office: ['office'],
  hire_security: [],
  militate: ['province'],
  campaign: ['province'],
  invest: ['province'],
  train_troops: ['province', 'unit'],
  move_troops: ['from', 'to', 'amount', 'unit'],
};
const PACKED_FIELDS: ReadonlyMap<string, readonly string[]> = new Map([
  ...Object.entries(FREQUENT_FIELDS),
  ...Object.entries(WORLD_FIELDS).map(([type, fields]): [string, string[]] => [type, Object.keys(fields)]),
  ['pass_event', []],
]);
const PACKED_TYPES = [...PACKED_FIELDS.keys()];

/** A move as it is stored: its place in the table and its values, or as it is when it is a rare one. */
export type PackedMove = readonly unknown[] | StoryMove;

export function packStoryMove(move: StoryMove): PackedMove {
  const fields = PACKED_FIELDS.get(move.type);
  if (!fields) return move;
  const values = fields.map((field) => (move as unknown as Record<string, unknown>)[field] ?? null);
  while (values.at(-1) === null) values.pop();
  return [PACKED_TYPES.indexOf(move.type), ...values];
}

/** Reads a stored move back, or null when it is not one. */
export function unpackStoryMove(packed: unknown): StoryMove | null {
  if (!Array.isArray(packed)) return parseStoryMove(packed);
  const [place, ...values] = packed as unknown[];
  const type = isCount(place) && PACKED_TYPES[place as number];
  if (!type) return null;
  const fields = PACKED_FIELDS.get(type)!.map((field, index) => [field, values[index] ?? undefined]);
  return parseStoryMove({ type, ...Object.fromEntries(fields) });
}

/** Applies a move; one that is not allowed right now returns the same state object. */
export function applyStoryMove(state: ConquestState, move: StoryMove): ConquestState {
  const isOfWorld = move.type === 'own_answer' || isWorldOrder(move.type);
  const next = isOfWorld
    ? applyWorldAction(state, move as WorldAction)
    : applyConquestMove(state, move as ConquestMove);
  return next === state ? state : followCampaign(next);
}
