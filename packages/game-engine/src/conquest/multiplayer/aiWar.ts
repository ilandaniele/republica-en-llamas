import { byText } from '../../utils.js';
import { ASSASSINATION_THRESHOLD, CAPITAL } from '../constants.js';
import { movableTroops } from '../command.js';
import { UNIT_TYPES } from '../forces.js';
import type { ConquestForce, ConquestProvince } from '../types.js';
import type { Candidates } from './ai.js';
import { findSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchAction } from './types.js';
import { distancesToCapital } from '../uprisingSimulation.js';
import { seatView } from './view.js';
import { commandedBy, isFriendly } from './war.js';

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];
export const SAFE_SECURITY = ASSASSINATION_THRESHOLD + 10;
const SUPPLY_GOAL = 50;

export const supplies: Candidates = (match, seatId) =>
  findSeat(match, seatId)!.career.supplies < SUPPLY_GOAL ? [{ type: 'develop_supplies' }] : [];

function enemyPressure(match: ConquestMatch, seatId: string, province: ConquestProvince): number {
  return province.adjacent
    .filter((id) => !isFriendly(match, seatId, id))
    .reduce((sum, id) => sum + match.provinces[id]!.troops, 0);
}

/** Trains where enemy neighbours outnumber the garrison most, or at the strongest base otherwise. */
export const train: Candidates = (match, seatId) => {
  const ranked = commandedBy(match, seatId)
    .map((id) => match.provinces[id]!)
    .map((p) => ({ id: p.id, gap: enemyPressure(match, seatId, p) - p.troops }))
    .sort((a, b) => b.gap - a.gap || byText(a.id, b.id));
  return ranked.map(({ id }) => ({ type: 'train_troops', province: id }));
};

interface Column {
  from: string;
  unit: (typeof UNIT_TYPES)[number];
  amount: number;
}

/** The largest force of one type a seat can send out of each province it commands. */
function columns(match: ConquestMatch, seatId: string): Column[] {
  const view = seatView(match, seatId);
  return commandedBy(match, seatId).map((from) =>
    UNIT_TYPES.map((unit) => ({ from, unit, amount: movableTroops(view, from, unit) })).reduce(
      (best, column) => (column.amount > best.amount ? column : best),
    ),
  );
}

/** Columns that clearly outnumber a hostile neighbour attack it, like the solo rebel AI. */
function strikes(match: ConquestMatch, seatId: string, rivals: boolean, margin = 1): ConquestMatchAction[] {
  const isTarget = (target: ConquestProvince) =>
    !isFriendly(match, seatId, target.id) && (rivals || HOSTILE.includes(target.force));
  return columns(match, seatId)
    .flatMap((column) =>
      match.provinces[column.from]!.adjacent.map((id) => match.provinces[id]!)
        .filter((target) => isTarget(target) && column.amount > target.troops * margin + 1)
        .map((target) => ({ column, target })),
    )
    .sort(
      (a, b) =>
        Number(b.target.id === CAPITAL) - Number(a.target.id === CAPITAL) ||
        a.target.troops - b.target.troops ||
        byText(a.target.id, b.target.id),
    )
    .map(({ column, target }) => ({ type: 'move_troops', ...column, to: target.id }));
}

export const defend: Candidates = (match, seatId) => strikes(match, seatId, false);
export const conquer: Candidates = (match, seatId) => strikes(match, seatId, true);
export const conquerSafely: Candidates = (match, seatId) => strikes(match, seatId, true, 2);

/** Troops over a garrison that rebels, who cannot afford a defeat, want before they attack. */
const REBEL_MARGIN = 6;

/** A rebel's war is won in the capital: its largest force drills until it can take the next step there. */
export const marchOnCapital: Candidates = (match, seatId) => {
  const distance = distancesToCapital(match);
  const [front] = columns(match, seatId).sort((a, b) => b.amount - a.amount);
  if (!front) return [];
  const [next] = match.provinces[front.from]!.adjacent.map((id) => match.provinces[id]!)
    .filter((p) => distance[p.id]! < distance[front.from]!)
    .sort((a, b) => a.troops - b.troops);
  const isSafe = next && (isFriendly(match, seatId, next.id) || front.amount > next.troops + REBEL_MARGIN);
  return isSafe
    ? [{ type: 'move_troops', ...front, to: next.id }]
    : [{ type: 'train_troops', province: front.from, unit: 'rebels' }];
};
