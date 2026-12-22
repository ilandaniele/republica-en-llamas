import { ASSASSINATION_THRESHOLD, CAPITAL } from '../constants.js';
import { getConquestCard } from '../events.js';
import type { ConquestEventChoice, ConquestForce, ConquestProvince } from '../types.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { defaultEventChoice, eventChoiceError } from './events.js';
import { applySeatAction } from './plan.js';
import { findSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchAction, EventChoice } from './types.js';
import { commandedBy, isFriendly, seatForce } from './war.js';

/**
 * Seat controllers: `caretaker` covers for absent players (defends, never stands for office); the
 * others are the styles of real bots, `passive` only in the balance simulation.
 */
export const CONQUEST_AI_POLICIES = ['caretaker', 'aggressive', 'builder', 'politician', 'passive'] as const;

export type ConquestAiPolicy = (typeof CONQUEST_AI_POLICIES)[number];

type Candidates = (match: ConquestMatch, seatId: string) => ConquestMatchAction[];

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];
const SAFE_SECURITY = ASSASSINATION_THRESHOLD + 10;
const SUPPLY_GOAL = 50;

const career = (match: ConquestMatch, seatId: string) => findSeat(match, seatId)!.career;

const guard: Candidates = (match, seatId) => {
  const { office, security } = career(match, seatId);
  return office !== 'civilian' && security < SAFE_SECURITY ? [{ type: 'hire_security' }] : [];
};

const fundraise: Candidates = () => [{ type: 'fundraise' }];

const standForOffice: Candidates = () => [{ type: 'run_for_office' }];

/** The heaviest district within reach: home, or the most populous province once national. */
function focusProvince(match: ConquestMatch, seatId: string): string {
  const { home, office, candidacy } = career(match, seatId);
  if (office !== 'presidente' && candidacy !== 'presidente') return home;
  return Object.values(match.provinces).sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id))[0]!
    .id;
}

const campaign: Candidates = (match, seatId) => [
  { type: 'campaign', province: focusProvince(match, seatId) },
];

const militate: Candidates = (match, seatId) => [
  { type: 'militate', province: focusProvince(match, seatId) },
];

const supplies: Candidates = (match, seatId) =>
  career(match, seatId).supplies < SUPPLY_GOAL ? [{ type: 'develop_supplies' }] : [];

function enemyPressure(match: ConquestMatch, seatId: string, province: ConquestProvince): number {
  const force = seatForce(findSeat(match, seatId)!);
  if (!force) return 0;
  return province.adjacent
    .filter((id) => !isFriendly(match, seatId, force, id))
    .reduce((sum, id) => sum + match.provinces[id]!.troops, 0);
}

/** Trains where enemy neighbours outnumber the garrison most, or at the strongest base otherwise. */
const train: Candidates = (match, seatId) => {
  const ranked = commandedBy(match, seatId)
    .map((id) => match.provinces[id]!)
    .map((p) => ({ id: p.id, gap: enemyPressure(match, seatId, p) - p.troops }))
    .sort((a, b) => b.gap - a.gap || a.id.localeCompare(b.id));
  return ranked.map(({ id }) => ({ type: 'train_troops', province: id }));
};

/** Garrisons that clearly outnumber a hostile neighbour attack it, like the solo rebel AI. */
function strikes(match: ConquestMatch, seatId: string, rivals: boolean, margin = 1): ConquestMatchAction[] {
  const force = seatForce(findSeat(match, seatId)!);
  if (!force) return [];
  const isTarget = (target: ConquestProvince) =>
    !isFriendly(match, seatId, force, target.id) && (rivals || HOSTILE.includes(target.force));
  return commandedBy(match, seatId)
    .map((id) => match.provinces[id]!)
    .flatMap((origin) =>
      origin.adjacent
        .map((id) => match.provinces[id]!)
        .filter((target) => isTarget(target) && origin.troops - 1 > target.troops * margin + 1)
        .map((target) => ({ origin, target })),
    )
    .sort(
      (a, b) =>
        Number(b.target.id === CAPITAL) - Number(a.target.id === CAPITAL) ||
        a.target.troops - b.target.troops ||
        a.target.id.localeCompare(b.target.id),
    )
    .map(({ origin, target }) => ({
      type: 'move_troops',
      from: origin.id,
      to: target.id,
      amount: origin.troops - 1,
    }));
}

const defend: Candidates = (match, seatId) => strikes(match, seatId, false);
const conquer: Candidates = (match, seatId) => strikes(match, seatId, true);
const conquerSafely: Candidates = (match, seatId) => strikes(match, seatId, true, 2);

const POLICIES: Record<ConquestAiPolicy, readonly Candidates[]> = {
  caretaker: [guard, defend, train, militate, fundraise],
  aggressive: [conquer, train, guard, standForOffice, militate, fundraise],
  builder: [guard, supplies, conquerSafely, train, standForOffice, militate, fundraise],
  politician: [guard, standForOffice, campaign, militate, fundraise],
  passive: [],
};

/**
 * A deterministic plan for one seat: the policy's candidates in priority order, keeping each
 * one that the plan check accepts after the earlier picks. Uses no dice, so replays match.
 */
export function planSeatAi(
  match: ConquestMatch,
  seatId: string,
  policy: ConquestAiPolicy = 'caretaker',
): ConquestMatchAction[] {
  const plan: ConquestMatchAction[] = [];
  let next: ConquestMatch = { ...match, seed: 0 };
  for (const candidates of POLICIES[policy]) {
    for (const action of candidates(next, seatId)) {
      if (plan.length >= MATCH_ACTIONS_PER_ROUND) return plan;
      const [after, error] = applySeatAction(next, seatId, action, plan.length, true);
      if (error) continue;
      plan.push(action);
      next = after;
      break;
    }
  }
  return plan;
}

function choiceValue(effect: ConquestEventChoice, security: number): number {
  const guardWeight = security < SAFE_SECURITY ? 0.5 : 0.1;
  return (
    (effect.support ?? 0) * 3 +
    (effect.renown ?? 0) * 1.5 +
    (effect.funds ?? 0) * 0.25 +
    (effect.supplies ?? 0) * 0.1 +
    (effect.security ?? 0) * guardWeight -
    (effect.unrest ?? 0) * 0.3
  );
}

/** The AI's answer to its seat's event card: the affordable option worth most to a career. */
export function planEventChoiceAi(match: ConquestMatch, seatId: string): EventChoice {
  const seat = findSeat(match, seatId);
  if (!seat?.event) return defaultEventChoice(match, seatId);
  const [first, second] = getConquestCard(seat.event.cardId).choices;
  const pick: EventChoice =
    choiceValue(first, seat.career.security) > choiceValue(second, seat.career.security) ? 0 : 1;
  return eventChoiceError(match, seatId, pick) ? defaultEventChoice(match, seatId) : pick;
}
