import { HISTORICAL_SCENARIOS } from '../constants.js';
import { endTurn } from '../run.js';
import type { EventCard, ScenarioId } from '../types.js';
import { applyConquestAction } from './actions.js';
import { COSTS, CONQUEST_PROVINCE_IDS, OFFICE_LADDER } from './constants.js';
import type { AiPartyId } from './constants.js';
import { countryStress } from './economy.js';
import { canChooseEventOption, getConquestCard } from './events.js';
import { presidentialContenders } from './politics/race.js';
import { needsSection } from './politics/section.js';
import { mustVote } from './politics/vote.js';
import { presidentialCard, presidentialDecisionError } from './presidency.js';
import { conquestActionError, openParties, reachableProvinces } from './rules.js';
import { createConquestGame } from './setup.js';
import { endConquestTurn } from './turn.js';
import type {
  ConquestAction,
  ConquestEventChoice,
  ConquestOffice,
  ConquestStart,
  ConquestState,
  PresidentialDecision,
} from './types.js';

/** `passive` only answers the cards it must; `sensible` also spends its actions. */
export type ScenarioBotPolicy = 'passive' | 'sensible';

export const SCENARIO_IDS = Object.keys(HISTORICAL_SCENARIOS) as ScenarioId[];

/** A civilian career is followed through this many turns (four elections). */
export const CIVILIAN_SIMULATION_TURNS = 16;

const LOW_SECURITY = 40;
const LOW_FUNDS = 15;
/** Votes a sensible president sees in a point of approval, and loses to a point of economic stress. */
const APPROVAL_VALUE = 0.2;
const STRESS_VALUE = 0.4;
/** Stress from which a sensible president puts the economy before the party. */
const PAINFUL_STRESS = 12;

function eventScore(effect: ConquestEventChoice): number {
  const { support = 0, renown = 0, funds = 0, security = 0, unrest = 0 } = effect;
  return support * 3 + renown * 0.5 + funds * 0.25 + security * 0.4 - unrest * 0.3;
}

function eventChoice(state: ConquestState, policy: ScenarioBotPolicy): 0 | 1 {
  const affordable = ([1, 0] as const).filter((choice) => canChooseEventOption(state, choice));
  if (policy === 'passive' || affordable.length < 2) return affordable[0] ?? 0;
  const { choices } = getConquestCard(state.pendingEvent!.cardId);
  return eventScore(choices[0]) > eventScore(choices[1]) ? 0 : 1;
}

function decisionsFor(card: EventCard): PresidentialDecision[] {
  if (card.isLaw) return [{ congress: 'vote' }, { congress: 'withdraw' }];
  return card.choices.map((_, choice) => ({ choice }));
}

/** What a decision is worth at the polls one turn later: approval, and the wallet voters judge by. */
function votesAfter(state: ConquestState, decision: PresidentialDecision): number {
  if (presidentialDecisionError(state, decision)) return -Infinity;
  const decided = applyConquestAction(state, { type: 'presidential_decision', decision });
  const game = endTurn(decided.presidency!.game);
  if (game.isGameOver) return -Infinity;
  const stress = countryStress({ ...decided, presidency: { ...decided.presidency!, game } });
  return game.political.popularity * APPROVAL_VALUE - stress * STRESS_VALUE;
}

/** Passive answers the first option (bills go to a vote); sensible looks one turn ahead for votes. */
function presidentialDecision(
  state: ConquestState,
  card: EventCard,
  policy: ScenarioBotPolicy,
): PresidentialDecision {
  const [first, ...rest] = decisionsFor(card);
  if (policy === 'passive') return first!;
  return rest.reduce(
    (best, decision) => (votesAfter(state, decision) > votesAfter(state, best) ? decision : best),
    first!,
  );
}

/** Where militancy pays most: big provinces where the party is not yet saturated. */
function militancyTarget(state: ConquestState): string {
  const party = state.player.party!;
  const value = (id: string) => {
    const province = state.provinces[id]!;
    return province.weight * Math.max(0.25, 1 - province.support[party] / 50);
  };
  const reach = reachableProvinces(state);
  return reach.reduce((best, id) => (value(id) > value(best) ? id : best), reach[0] ?? state.player.home);
}

function strongestJoinableParty(state: ConquestState): AiPartyId {
  const support = state.provinces[state.player.home]!.support;
  const joinable = openParties(state);
  return joinable.reduce((best, party) => (support[party] > support[best] ? party : best));
}

/** The political career on its own: what a sensible bot does with an action. */
export function nextAction(state: ConquestState): ConquestAction {
  const { player } = state;
  if (!player.party) return { type: 'join_party', party: strongestJoinableParty(state) };
  if (player.security < LOW_SECURITY && player.funds >= COSTS.security) return { type: 'hire_security' };
  if (player.funds < LOW_FUNDS) return { type: 'fundraise' };
  const internal: ConquestAction = { type: 'call_internal' };
  if (needsSection(state) && !conquestActionError(state, internal)) return internal;
  const run: ConquestAction = { type: 'run_for_office' };
  if (!conquestActionError(state, run)) return run;
  if (player.candidacy && player.funds >= COSTS.campaign) return { type: 'campaign', province: player.home };
  const stabilise: ConquestAction = { type: 'economic_measure', measure: 'raise_rates' };
  if (countryStress(state) >= PAINFUL_STRESS && !conquestActionError(state, stabilise)) return stabilise;
  return { type: 'militate', province: militancyTarget(state) };
}

function answerCards(state: ConquestState, policy: ScenarioBotPolicy): ConquestState {
  let next = state;
  if (next.pendingEvent)
    next = applyConquestAction(next, { type: 'resolve_event', choice: eventChoice(next, policy) });
  const card = presidentialCard(next);
  if (card)
    next = applyConquestAction(next, {
      type: 'presidential_decision',
      decision: presidentialDecision(next, card, policy),
    });
  return next;
}

/** Chooses what to do with one action, for bots that play something other than the plain career. */
export type ActionPlanner = (state: ConquestState) => ConquestAction;

function spendActions(state: ConquestState, plan: ActionPlanner): ConquestState {
  let next = state;
  while (next.actionPoints > 0 && !next.isOver) {
    const acted = applyConquestAction(next, plan(next));
    if (acted === next) return next;
    next = acted;
  }
  return next;
}

/** Goes to the polls for its own side, or for the favourite when its party has no candidate. */
function goVote(state: ConquestState): ConquestState {
  if (!mustVote(state)) return state;
  const contenders = presidentialContenders(state);
  const own = contenders.find(({ party }) => party === state.player.party) ?? contenders[0];
  return applyConquestAction(state, { type: 'cast_vote', ballot: own?.party ?? 'blank' });
}

/** Plays one turn for the bot and closes it. */
export function playBotTurn(
  state: ConquestState,
  policy: ScenarioBotPolicy,
  plan: ActionPlanner = nextAction,
): ConquestState {
  const answered = answerCards(state, policy);
  return endConquestTurn(policy === 'sensible' ? goVote(spendActions(answered, plan)) : answered);
}

function scenarioStart(seed: number, scenarioId: ScenarioId, startAs: ConquestStart): ConquestState {
  const home = CONQUEST_PROVINCE_IDS[seed % CONQUEST_PROVINCE_IDS.length]!;
  return createConquestGame(seed, { playerName: 'Bot', home, scenarioId, startAs });
}

/** Whether a historical president is still in office right after the first election. */
export function presidentKeepsOffice(
  seed: number,
  scenarioId: ScenarioId,
  policy: ScenarioBotPolicy,
): boolean {
  let state = scenarioStart(seed, scenarioId, 'president');
  while (state.turn < state.electionEvery && !state.isOver) state = playBotTurn(state, policy);
  return state.player.status === 'active' && state.player.office === 'presidente';
}

/** Highest office a sensible civilian bot reaches in CIVILIAN_SIMULATION_TURNS. */
export function civilianBestOffice(seed: number, scenarioId: ScenarioId): ConquestOffice {
  let state = scenarioStart(seed, scenarioId, 'civilian');
  let best = 0;
  while (state.turn <= CIVILIAN_SIMULATION_TURNS && !state.isOver) {
    state = playBotTurn(state, 'sensible');
    best = Math.max(best, OFFICE_LADDER.indexOf(state.player.office));
  }
  return OFFICE_LADDER[best]!;
}

export interface ScenarioBalanceRow {
  scenarioId: ScenarioId;
  passiveKeeps: number;
  sensibleKeeps: number;
  /** Share of civilian runs reaching intendente, and diputado, or higher. */
  civilianIntendente: number;
  civilianDiputado: number;
}

export function seedRange(runs: number, firstSeed: number): number[] {
  return Array.from({ length: runs }, (_, offset) => firstSeed + offset);
}

export const share = (seeds: readonly number[], hit: (seed: number) => boolean) =>
  seeds.filter(hit).length / seeds.length;

export function keepOfficeRate(
  scenarioId: ScenarioId,
  policy: ScenarioBotPolicy,
  runs: number,
  firstSeed = 1,
): number {
  return share(seedRange(runs, firstSeed), (seed) => presidentKeepsOffice(seed, scenarioId, policy));
}

/** Share of sensible civilian runs reaching at least the given office. */
export function civilianReachRate(
  scenarioId: ScenarioId,
  office: ConquestOffice,
  runs: number,
  firstSeed = 1,
): number {
  const rank = OFFICE_LADDER.indexOf(office);
  return share(
    seedRange(runs, firstSeed),
    (seed) => OFFICE_LADDER.indexOf(civilianBestOffice(seed, scenarioId)) >= rank,
  );
}

export function scenarioBalance(scenarioId: ScenarioId, runs: number, firstSeed = 1): ScenarioBalanceRow {
  return {
    scenarioId,
    passiveKeeps: keepOfficeRate(scenarioId, 'passive', runs, firstSeed),
    sensibleKeeps: keepOfficeRate(scenarioId, 'sensible', runs, firstSeed),
    civilianIntendente: civilianReachRate(scenarioId, 'intendente', runs, firstSeed),
    civilianDiputado: civilianReachRate(scenarioId, 'diputado', runs, firstSeed),
  };
}

export function runScenarioSimulation(runs: number, firstSeed = 1): ScenarioBalanceRow[] {
  return SCENARIO_IDS.map((id) => scenarioBalance(id, runs, firstSeed));
}
