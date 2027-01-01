import { byText } from '../../utils.js';
import { getConquestCard } from '../events.js';
import { presidentialContenders } from '../politics/race.js';
import type { ConquestBallot } from '../politics/types.js';
import { mustVote } from '../politics/vote.js';
import type { ConquestEventChoice } from '../types.js';
import {
  FAIR_ODDS,
  calmStreets,
  earn,
  govern,
  isPlotting,
  plot,
  practise,
  prepareRising,
  rally,
  standDown,
} from './aiNation.js';
import { SAFE_SECURITY, conquer, conquerSafely, defend, marchOnCapital, supplies, train } from './aiWar.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { defaultEventChoice, eventChoiceError } from './events.js';
import { needsSection } from '../politics/section.js';
import { applySeatAction } from './plan.js';
import { publishedMatch } from './privacy.js';
import { findSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchAction, EventChoice } from './types.js';
import { seatView } from './view.js';

/**
 * Seat controllers: `caretaker` covers for absent players (defends, never stands for office); the
 * others are the styles of real bots, `passive` only in the balance simulation.
 */
export const CONQUEST_AI_POLICIES = [
  'caretaker',
  'aggressive',
  'builder',
  'politician',
  'plotter',
  'passive',
] as const;

export type ConquestAiPolicy = (typeof CONQUEST_AI_POLICIES)[number];

export type Candidates = (match: ConquestMatch, seatId: string) => ConquestMatchAction[];

const career = (match: ConquestMatch, seatId: string) => findSeat(match, seatId)!.career;

/** An exposed office holder hires bodyguards, or raises the money for them first. */
const guard: Candidates = (match, seatId) => {
  const { office, security } = career(match, seatId);
  if (office === 'civilian' || security >= SAFE_SECURITY) return [];
  return [{ type: 'hire_security' }, { type: 'fundraise' }];
};

/** The lists of an established party go through its local section first. */
const standForOffice: Candidates = (match, seatId) =>
  needsSection(seatView(match, seatId)) ? [{ type: 'call_internal' }] : [{ type: 'run_for_office' }];

/** The heaviest district within reach: home, or the most populous province once national. */
function focusProvince(match: ConquestMatch, seatId: string): string {
  const { home, office, candidacy } = career(match, seatId);
  if (office !== 'presidente' && candidacy !== 'presidente') return home;
  return Object.values(match.provinces).sort((a, b) => b.weight - a.weight || byText(a.id, b.id))[0]!.id;
}

const campaign: Candidates = (match, seatId) => [
  { type: 'campaign', province: focusProvince(match, seatId) },
];

const militate: Candidates = (match, seatId) => [
  { type: 'militate', province: focusProvince(match, seatId) },
];

const POLITICS: readonly Candidates[] = [
  guard,
  govern,
  standForOffice,
  rally,
  calmStreets,
  campaign,
  practise,
  militate,
  earn,
];

const POLICIES: Record<ConquestAiPolicy, readonly Candidates[]> = {
  caretaker: [guard, defend, calmStreets, train, militate, earn],
  aggressive: [conquer, guard, train, govern, standForOffice, militate, earn],
  builder: [guard, supplies, conquerSafely, train, govern, standForOffice, militate, earn],
  politician: POLITICS,
  plotter: POLITICS,
  passive: [],
};

/** A plotter gives up its career for odds at home that the other styles would not. */
const PLOTTER_ODDS = 0.25;

/** A rebel has a war to win, whatever it was before. */
const INSURGENT: readonly Candidates[] = [marchOnCapital, marchOnCapital, train, earn];
const PLOTTING: readonly Candidates[] = [guard, plot, plot, prepareRising, prepareRising];

function candidatesFor(match: ConquestMatch, seatId: string, policy: ConquestAiPolicy) {
  if (policy === 'caretaker' || policy === 'passive') return POLICIES[policy];
  if (career(match, seatId).status === 'resistance') return INSURGENT;
  const odds = policy === 'plotter' ? PLOTTER_ODDS : FAIR_ODDS;
  return isPlotting(seatView(match, seatId), odds) ? PLOTTING : [standDown, ...POLICIES[policy]];
}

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
  let next = publishedMatch(match);
  for (const candidates of candidatesFor(match, seatId, policy)) {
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

/** Votes for its own side, an ally's candidate if its party has none, or the poll's favourite. */
export function planVoteAi(match: ConquestMatch, seatId: string): ConquestBallot | null {
  const view = seatView(match, seatId);
  if (!mustVote(view)) return null;
  const { party, allies } = view.player;
  const contenders = presidentialContenders(view);
  const own = contenders.find((entry) => entry.party === party);
  const allied = contenders.find((entry) => allies.includes(entry.party));
  return (own ?? allied ?? contenders[0])?.party ?? 'blank';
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
