import type {
  ChamberId,
  ChoiceEffect,
  ConsultaBonus,
  EventCard,
  GameState,
  LawInitiative,
  LawMajority,
  NumericEffectKey,
} from './types.js';
import { clamp, createRng } from './utils.js';
import { scaleVotes, shiftVotes, voteChamber, type ChamberTally, type VoteClimate } from './legislature.js';

export type CongressActionId = 'radical' | 'presupuesto' | 'cadena' | 'gobernadores' | 'decreto';
export type SwingLegislatorId =
  | 'urquiza'
  | 'ferreyra'
  | 'dominguez'
  | 'paz'
  | 'villegas'
  | 'rios'
  | 'medina'
  | 'torres'
  | 'blanco'
  | 'caceres';
/** Classic sessions make you answer everyone; 'skip', which leaves a vote as counted, is only for the conquest. */
export type SwingChoice = 'accept' | 'refuse' | 'decide' | 'skip';
export type LawResponse = 'promulgate' | 'veto' | 'consulta';
export type SessionStatus =
  | 'passed'
  | 'rejected'
  | 'quorumFailed'
  | 'withdrawn'
  | 'decree'
  | 'promulgated'
  | 'vetoSustained'
  | 'vetoOverridden';

export interface CongressDecisions {
  actions: CongressActionId[];
  swingChoices: SwingChoice[];
  /**
   * Votes each undecided legislator brings, in every chamber still to vote, to a bill that falls short.
   * Without it, they bring one in any close vote.
   */
  swingBloc?: Readonly<Record<ChamberId, number>>;
  withdraw?: boolean;
  response?: LawResponse;
}

export interface ConsultaResult {
  won: boolean;
  winChance: number;
}

export interface CongressOutcome {
  initiative: LawInitiative;
  majority: LawMajority;
  decreeAllowed: boolean;
  actionPointsLeft: number;
  bonusVotes: number;
  usedDecree: boolean;
  withdrawn: boolean;
  chambers: ChamberTally[];
  swingChamber: ChamberId | null;
  swingCandidates: SwingLegislatorId[];
  approved: boolean;
  quorumFailed: boolean;
  responses: LawResponse[];
  response: LawResponse | null;
  override: ChamberTally[] | null;
  consulta: ConsultaResult | null;
  consultaBonus: ConsultaBonus | null;
  status: SessionStatus;
  choiceIndex: number;
  effects: ChoiceEffect;
}

interface CongressAction {
  voteRange: [number, number];
  effects: ChoiceEffect;
  isDecree?: boolean;
}

export const CONGRESS_ACTION_POINTS = 3;
export const SWING_CANDIDATE_COUNT = 3;
const SWING_MARGIN: Record<ChamberId, number> = { diputados: 5, senado: 2 };
const DNU_FORBIDDEN_TOPICS = new Set(['penal', 'tributaria', 'electoral']);
export const CONSULTA_VOTE_BONUS = 15;
export const CONSULTA_COST: ChoiceEffect = { stabilityDelta: -6 };
export const CONSULTA_DEFEAT: ChoiceEffect = { popularityDelta: -8 };
export const VETO_OVERRIDE_COST: ChoiceEffect = { popularityDelta: -4, mediaCredibilityDelta: -4 };

export const CONGRESS_ACTIONS: Record<CongressActionId, CongressAction> = {
  radical: { voteRange: [8, 12], effects: { popularityDelta: -5 } },
  presupuesto: { voteRange: [10, 15], effects: { deficitDelta: 3 } },
  cadena: { voteRange: [3, 7], effects: { mediaCredibilityDelta: -8 } },
  gobernadores: { voteRange: [6, 10], effects: { foreignReservesDelta: -2, popularityDelta: -3 } },
  decreto: {
    voteRange: [0, 0],
    effects: { stabilityDelta: -15, mediaCredibilityDelta: -12, emergencyDecreeDelta: 1 },
    isDecree: true,
  },
};

export const SWING_LEGISLATORS: Record<SwingLegislatorId, ChoiceEffect> = {
  urquiza: { deficitDelta: 2 },
  ferreyra: { deficitDelta: 2, popularityDelta: -3 },
  dominguez: { deficitDelta: 3 },
  paz: { foreignReservesDelta: -4 },
  villegas: { deficitDelta: 2, popularityDelta: 5 },
  rios: { deficitDelta: 2 },
  medina: { marketConfidenceDelta: 5, deficitDelta: 1 },
  torres: { deficitDelta: 3 },
  blanco: { deficitDelta: 2 },
  caceres: { deficitDelta: 1, popularityDelta: 3 },
};

export const SWING_LEGISLATOR_IDS = Object.keys(SWING_LEGISLATORS) as SwingLegislatorId[];

export const LAW_CHOICE = { passed: 0, rejected: 1, decree: 2, withdrawn: 3 } as const;
export const OPPOSITION_LAW_CHOICE = { enacted: 0, vetoed: 1, rejected: 2 } as const;

export function mergeEffects(a: ChoiceEffect, b: ChoiceEffect): ChoiceEffect {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<NumericEffectKey>;
  const result: ChoiceEffect = {};
  for (const key of keys) {
    result[key] = (a[key] ?? 0) + (b[key] ?? 0);
  }
  return result;
}

export function lawInitiative(card: EventCard): LawInitiative {
  return card.law?.initiative ?? 'executive';
}

export function isDecreeAllowed(card: EventCard): boolean {
  return lawInitiative(card) === 'executive' && !DNU_FORBIDDEN_TOPICS.has(card.law?.topic ?? '');
}

function chamberOrder(card: EventCard): ChamberId[] {
  return card.law?.origin === 'senado' ? ['senado', 'diputados'] : ['diputados', 'senado'];
}

function pickSwingCandidates(rng: () => number): SwingLegislatorId[] {
  const pool = [...SWING_LEGISLATOR_IDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j] as SwingLegislatorId, pool[i] as SwingLegislatorId];
  }
  return pool.slice(0, SWING_CANDIDATE_COUNT);
}

function negotiate(actions: CongressActionId[], rng: () => number) {
  let bonusVotes = 0;
  let effects: ChoiceEffect = {};
  let usedDecree = false;
  let actionPointsLeft = CONGRESS_ACTION_POINTS;

  actions.forEach((id, i) => {
    const action = CONGRESS_ACTIONS[id];
    if (!action) throw new Error(`Unknown congress action: ${id}`);
    if (usedDecree || actionPointsLeft <= 0 || actions.indexOf(id) !== i) {
      throw new Error(`Congress action not allowed: ${id}`);
    }
    effects = mergeEffects(effects, action.effects);
    if (action.isDecree) {
      usedDecree = true;
      return;
    }
    const [min, max] = action.voteRange;
    bonusVotes += min + Math.floor(rng() * (max - min + 1));
    actionPointsLeft -= 1;
  });

  return { bonusVotes, effects, usedDecree, actionPointsLeft };
}

function lobbySwingVotes(
  candidates: SwingLegislatorId[],
  choices: SwingChoice[],
  rng: () => number,
): { netVotes: number; effects: ChoiceEffect } {
  if (choices.length > candidates.length) throw new Error('More swing choices than swing legislators');
  let netVotes = 0;
  let effects: ChoiceEffect = {};
  choices.forEach((choice, i) => {
    if (choice === 'accept') {
      effects = mergeEffects(effects, SWING_LEGISLATORS[candidates[i] as SwingLegislatorId]);
      netVotes += 1;
    } else if (choice === 'refuse') {
      netVotes -= 1;
    } else if (choice === 'decide') {
      netVotes += rng() < 0.5 ? 1 : -1;
    }
  });
  return { netVotes, effects };
}

function distress(state: GameState): number {
  const { popularity, socialStability } = state.political;
  const openCrises = state.activeCrises.filter((crisis) => !crisis.resolved).length;
  const low = (value: number) => Math.max(0, (50 - value) / 50) * 0.5;
  return clamp(low(popularity) + low(socialStability) + openCrises * 0.1, 0, 1);
}

export function voteClimate(state: GameState, card: EventCard): VoteClimate {
  const { congress, political } = state;
  const supportBonus =
    congress.independentSupportBonus / 100 +
    (congress.coalitionTurnsRemaining > 0 ? 0.15 : 0) -
    (political.emergencyDecreesUsed > 2 ? 0.2 : 0);
  return {
    initiative: lawInitiative(card),
    popularity: political.popularity,
    distress: distress(state),
    controversial: card.law?.controversial ?? false,
    unpopular: (card.choices[0]?.effects.popularityDelta ?? 0) < 0,
    supportBonus: clamp(supportBonus, -0.3, 0.6),
  };
}

function sessionRng(state: GameState, salt: number): () => number {
  return createRng(state.seed + state.turn * salt);
}

function consultaVotes(state: GameState, card: EventCard): number {
  const bonus = state.congress.consultaBonus;
  return bonus?.lawId === card.id ? bonus.votes : 0;
}

/** Whether the undecided legislators of a chamber can still change how it votes. */
function isWithinReach({ yes, required, quorumReached, chamber }: ChamberTally, bloc?: number): boolean {
  if (!quorumReached) return false;
  if (!bloc) return Math.abs(yes - required) <= SWING_MARGIN[chamber];
  return yes < required && required - yes <= bloc * SWING_CANDIDATE_COUNT;
}

function voteBill(
  state: GameState,
  card: EventCard,
  bonusVotes: number,
  { swingChoices, swingBloc }: CongressDecisions,
) {
  const climate = voteClimate(state, card);
  const majority = card.law?.majority ?? 'simple';
  const swingRng = sessionRng(state, 53);
  const chambers: ChamberTally[] = [];
  let swingChamber: ChamberId | null = null;
  let swingCandidates: SwingLegislatorId[] = [];
  let effects: ChoiceEffect = {};
  let blocs = 0;

  for (const [index, chamber] of chamberOrder(card).entries()) {
    const rng = createRng(state.seed + state.turn * 31 + index);
    let tally = shiftVotes(
      voteChamber(state.congress, chamber, majority, climate, rng),
      scaleVotes(bonusVotes, chamber),
    );
    const bloc = swingBloc?.[chamber];
    if (bloc) tally = shiftVotes(tally, blocs * bloc);
    if (!swingChamber && climate.initiative === 'executive' && isWithinReach(tally, bloc)) {
      swingChamber = chamber;
      swingCandidates = pickSwingCandidates(swingRng);
      const swing = lobbySwingVotes(swingCandidates, swingChoices, swingRng);
      tally = shiftVotes(tally, swing.netVotes * (bloc ?? 1));
      blocs = swing.netVotes;
      effects = swing.effects;
    }
    chambers.push(tally);
    if (!tally.passed) break;
  }
  if (!swingChamber && swingChoices.length > 0) throw new Error('No swing legislators in this session');
  return { chambers, swingChamber, swingCandidates, effects, majority, climate };
}

function voteOverride(state: GameState, card: EventCard, climate: VoteClimate): ChamberTally[] {
  return chamberOrder(card).map((chamber, index) =>
    voteChamber(
      state.congress,
      chamber,
      'twoThirds',
      climate,
      createRng(state.seed + state.turn * 97 + index),
    ),
  );
}

export function consultaWinChance(popularity: number): number {
  return clamp((popularity - 20) / 60, 0.05, 0.95);
}

function callConsulta(state: GameState): ConsultaResult {
  const winChance = consultaWinChance(state.political.popularity);
  return { won: sessionRng(state, 71)() < winChance, winChance };
}

function validateDecisions(card: EventCard, decisions: CongressDecisions, usedDecree: boolean) {
  const executive = lawInitiative(card) === 'executive';
  if (!executive && (decisions.actions.length > 0 || decisions.withdraw)) {
    throw new Error(`Opposition law ${card.id} cannot be negotiated or withdrawn`);
  }
  if (usedDecree && !isDecreeAllowed(card)) throw new Error(`Decree not allowed for ${card.id}`);
  if (decisions.withdraw && usedDecree) throw new Error('Cannot withdraw a law enacted by decree');
}

type SessionBase = Omit<
  CongressOutcome,
  'status' | 'choiceIndex' | 'responses' | 'response' | 'override' | 'consulta' | 'consultaBonus'
>;

function settle(base: SessionBase, status: SessionStatus, choiceIndex: number): CongressOutcome {
  return {
    ...base,
    status,
    choiceIndex,
    responses: [],
    response: null,
    override: null,
    consulta: null,
    consultaBonus: null,
  };
}

function availableResponses(base: SessionBase): LawResponse[] {
  if (base.usedDecree || base.withdrawn) return [];
  if (base.initiative === 'opposition') return base.approved ? ['promulgate', 'veto'] : [];
  return base.approved ? [] : ['consulta'];
}

function resolveOppositionLaw(
  state: GameState,
  card: EventCard,
  outcome: CongressOutcome,
  climate: VoteClimate,
): CongressOutcome {
  if (!outcome.approved) return { ...outcome, choiceIndex: OPPOSITION_LAW_CHOICE.rejected };
  if (outcome.response !== 'veto') {
    return { ...outcome, status: 'promulgated', choiceIndex: OPPOSITION_LAW_CHOICE.enacted };
  }
  const override = voteOverride(state, card, climate);
  const overridden = override.every((c) => c.passed);
  return {
    ...outcome,
    override,
    status: overridden ? 'vetoOverridden' : 'vetoSustained',
    choiceIndex: overridden ? OPPOSITION_LAW_CHOICE.enacted : OPPOSITION_LAW_CHOICE.vetoed,
    effects: overridden ? mergeEffects(outcome.effects, VETO_OVERRIDE_COST) : outcome.effects,
  };
}

function resolveConsulta(state: GameState, card: EventCard, outcome: CongressOutcome): CongressOutcome {
  if (outcome.response !== 'consulta') return outcome;
  const consulta = callConsulta(state);
  return {
    ...outcome,
    consulta,
    consultaBonus: consulta.won ? { lawId: card.id, votes: CONSULTA_VOTE_BONUS } : null,
    effects: mergeEffects(mergeEffects(outcome.effects, CONSULTA_COST), consulta.won ? {} : CONSULTA_DEFEAT),
  };
}

function sessionBase(
  card: EventCard,
  negotiation: ReturnType<typeof negotiate>,
  vote: ReturnType<typeof voteBill> | null,
  bonusVotes: number,
): SessionBase {
  const chambers = vote?.chambers ?? [];
  return {
    initiative: lawInitiative(card),
    majority: card.law?.majority ?? 'simple',
    decreeAllowed: isDecreeAllowed(card),
    actionPointsLeft: negotiation.actionPointsLeft,
    bonusVotes,
    usedDecree: negotiation.usedDecree,
    withdrawn: !vote && !negotiation.usedDecree,
    chambers,
    swingChamber: vote?.swingChamber ?? null,
    swingCandidates: vote?.swingCandidates ?? [],
    approved: negotiation.usedDecree || (chambers.length > 0 && chambers.every((c) => c.passed)),
    quorumFailed: chambers.some((c) => !c.quorumReached),
    effects: mergeEffects(negotiation.effects, vote?.effects ?? {}),
  };
}

function votedStatus(base: SessionBase): SessionStatus {
  if (base.approved) return 'passed';
  return base.quorumFailed ? 'quorumFailed' : 'rejected';
}

export function resolveCongressSession(
  state: GameState,
  card: EventCard,
  decisions: CongressDecisions,
): CongressOutcome {
  const negotiation = negotiate(decisions.actions, sessionRng(state, 1));
  validateDecisions(card, decisions, negotiation.usedDecree);
  const skipsVote = negotiation.usedDecree || decisions.withdraw === true;
  if (skipsVote && decisions.swingChoices.length > 0) throw new Error('No swing legislators in this session');
  const bonusVotes = negotiation.bonusVotes + consultaVotes(state, card);
  const vote = skipsVote ? null : voteBill(state, card, bonusVotes, decisions);
  const base = sessionBase(card, negotiation, vote, bonusVotes);
  const responses = availableResponses(base);
  if (decisions.response && !responses.includes(decisions.response)) {
    throw new Error(`Response ${decisions.response} not available`);
  }
  if (base.usedDecree) return settle(base, 'decree', LAW_CHOICE.decree);
  if (!vote) return settle(base, 'withdrawn', LAW_CHOICE.withdrawn);

  const outcome: CongressOutcome = {
    ...settle(base, votedStatus(base), base.approved ? LAW_CHOICE.passed : LAW_CHOICE.rejected),
    responses,
    response: decisions.response ?? null,
  };
  return base.initiative === 'opposition'
    ? resolveOppositionLaw(state, card, outcome, vote.climate)
    : resolveConsulta(state, card, outcome);
}

export function applyCongressOutcome(state: GameState, outcome: CongressOutcome): GameState {
  const { consultaBonus: _previous, ...congress } = state.congress;
  return {
    ...state,
    congress: outcome.consultaBonus ? { ...congress, consultaBonus: outcome.consultaBonus } : congress,
  };
}
