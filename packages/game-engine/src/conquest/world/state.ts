import type { ConquestState } from '../types.js';
import { adjacentCells, cellDistance, isAbroad, isSea, nearestCell, terrainAt } from './grid.js';
import { isHostileCity } from './movement.js';
import { MAX_STRENGTH, UNIT_PROFILES } from './units.js';
import type { Domain } from './units.js';
import type { WorldError } from './errors.js';
import type { ConquestWorld, FieldUnit, WorldCard, WorldLogEntry, WorldNews, WorldScene } from './types.js';

/** Bands and armies each side can keep in the field. */
export const MAX_UNITS_PER_SIDE = 16;
const MAX_CARDS = 3;
const MAX_SCENES = 12;

export function updateWorld(state: ConquestState, update: Partial<ConquestWorld>): ConquestState {
  return { ...state, world: { ...state.world!, ...update } };
}

export function logWorld(
  state: ConquestState,
  news: WorldNews,
  details: Omit<Partial<WorldLogEntry>, 'turn' | 'kind' | 'news'> = {},
): ConquestState {
  return { ...state, log: [...state.log, { turn: state.turn, kind: 'world', news, ...details }] };
}

export function addScene(state: ConquestState, scene: WorldScene): ConquestState {
  return updateWorld(state, { scenes: [...state.world!.scenes, scene].slice(-MAX_SCENES) });
}

/** Puts a card on the table, behind the ones already there; a full table lets it pass. */
export function dealWorldCard(state: ConquestState, card: WorldCard): ConquestState {
  const { cards, dealt } = state.world!;
  if (cards.length >= MAX_CARDS || cards.some(({ id }) => id === card.id)) return state;
  return updateWorld(state, { cards: [...cards, card], dealt: { ...dealt, [card.id]: state.turn } });
}

export const findUnit = (state: ConquestState, id: number): FieldUnit | undefined =>
  state.world!.units.find((unit) => unit.id === id);

export const unitsOf = (state: ConquestState, side: FieldUnit['side']): FieldUnit[] =>
  state.world!.units.filter((unit) => unit.side === side);

export function changeUnit(state: ConquestState, id: number, change: Partial<FieldUnit>): ConquestState {
  const units = state.world!.units.map((unit) => (unit.id === id ? { ...unit, ...change } : unit));
  return updateWorld(state, { units });
}

export function clearTarget(state: ConquestState, id: number): ConquestState {
  const units = state.world!.units.map((unit) => {
    if (unit.id !== id) return unit;
    const { target: _target, ...idle } = unit;
    return idle;
  });
  return updateWorld(state, { units });
}

/** Takes strength from a unit; at zero it is gone. */
export function hurtUnit(state: ConquestState, id: number, damage: number): ConquestState {
  const units = state.world!.units.flatMap((unit) => {
    if (unit.id !== id) return [unit];
    const strength = unit.strength - damage;
    return strength > 0 ? [{ ...unit, strength }] : [];
  });
  return updateWorld(state, { units });
}

export const removeUnit = (state: ConquestState, id: number): ConquestState =>
  updateWorld(state, { units: state.world!.units.filter((unit) => unit.id !== id) });

function canStand(domain: Domain, cell: number, isForeign: boolean): boolean {
  if (domain === 'air') return true;
  if (domain === 'sea') return isSea(cell);
  return !isSea(cell) && terrainAt(cell) !== 'peak' && (isForeign || !isAbroad(cell));
}

/** The free cell closest to a point where a unit can be put down. */
export function freeCellNear(
  state: ConquestState,
  { type, side }: Pick<FieldUnit, 'type' | 'side'>,
  near: number,
): number | null {
  const taken = new Set(state.world!.units.map(({ cell }) => cell));
  return nearestCell(
    near,
    (cell) =>
      !taken.has(cell) &&
      canStand(UNIT_PROFILES[type].domain, cell, side === 'foreign') &&
      !isHostileCity(state, side, cell),
  );
}

/** Why a side cannot put one more unit in the field, if it cannot. */
export const roomError = (state: ConquestState, side: FieldUnit['side']): WorldError | null =>
  unitsOf(state, side).length >= MAX_UNITS_PER_SIDE ? 'too_many_units' : null;

type NewUnit = Pick<FieldUnit, 'type' | 'side'> &
  Partial<Pick<FieldUnit, 'strength' | 'moves' | 'nation' | 'target' | 'hasFought'>>;

/** The first number no unit of the same kind and flag is using. */
function freeBadge(units: readonly FieldUnit[], { type, side, nation }: NewUnit): number {
  const taken = new Set(
    units
      .filter((unit) => unit.type === type && unit.side === side && unit.nation === nation)
      .map(({ badge }) => badge),
  );
  let badge = 0;
  while (taken.has(badge)) badge++;
  return badge;
}

/** Puts a new unit on the map, next to a point when that cell is taken. */
export function placeUnit(state: ConquestState, near: number, unit: NewUnit): ConquestState {
  const { units, nextUnit } = state.world!;
  if (roomError(state, unit.side)) return state;
  const cell = freeCellNear(state, unit, near);
  if (cell === null) return state;
  const placed: FieldUnit = {
    strength: MAX_STRENGTH,
    moves: 0,
    hasFought: false,
    badge: freeBadge(units, unit),
    ...unit,
    id: nextUnit,
    cell,
  };
  return updateWorld(state, { units: [...units, placed], nextUnit: nextUnit + 1 });
}

export const unitsWithin = (state: ConquestState, cell: number, reach: number): FieldUnit[] =>
  state.world!.units.filter((unit) => cellDistance(unit.cell, cell) <= reach);

export const isAtWarWith = (state: ConquestState, nation: string): boolean =>
  state.world!.wars.some((war) => war.nation === nation);

/** Whether an enemy army stands at the gates of a place. */
export function isBesieged(state: ConquestState, cell: number, holder: FieldUnit['side']): boolean {
  const gates = new Set(adjacentCells(cell));
  return state.world!.units.some(
    (unit) => unit.side !== holder && gates.has(unit.cell) && UNIT_PROFILES[unit.type].holds,
  );
}
