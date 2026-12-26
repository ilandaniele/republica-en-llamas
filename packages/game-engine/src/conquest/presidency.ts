import { resolveCongressSession } from '../congressSession.js';
import { initGame } from '../gameLoop.js';
import { endTurn, resolveTurn } from '../run.js';
import type { TurnDecision } from '../run.js';
import type { EventCard, GameState } from '../types.js';
import { clamp } from '../utils.js';
import { characterOf } from './characters.js';
import { nationalEconomy } from './economy.js';
import { congressDecisions, lawNews } from './lawSession.js';
import { drawNationalCard } from './nationalCards.js';
import { shiftEverywhere, stepRng } from './support.js';
import type { ConquestState, PresidentialDecision } from './types.js';

export const PRESIDENCY_DIFFICULTY = 'normal';
/** Approval at or above this pays PRESIDENCY_APPROVAL_BONUS extra points per turn. */
export const PRESIDENCY_GOOD_APPROVAL = 55;
export const PRESIDENCY_APPROVAL_BONUS = 4;
/** Each full step of approval away from 50 moves the party one point in every province. */
const APPROVAL_STEP = 12;
const MAX_SUPPORT_SWING = 3;
export const OUSTER_SUPPORT_LOSS = 6;
export const OUSTER_RENOWN_LOSS = 10;

export interface PresidencyFeedback {
  approval: number;
  supportDelta: number;
  bonus: number;
}

export function holdsPresidency(state: ConquestState): boolean {
  return state.player.status === 'active' && state.player.office === 'presidente';
}

/** How the national government's approval feeds back into the race each turn. */
export function presidencyFeedback(game: GameState): PresidencyFeedback {
  const approval = Math.round(game.political.popularity);
  const supportDelta = clamp(
    Math.trunc((approval - 50) / APPROVAL_STEP),
    -MAX_SUPPORT_SWING,
    MAX_SUPPORT_SWING,
  );
  return {
    approval,
    supportDelta,
    bonus: approval >= PRESIDENCY_GOOD_APPROVAL ? PRESIDENCY_APPROVAL_BONUS : 0,
  };
}

export function presidencyBonus(state: ConquestState): number {
  return state.presidency && holdsPresidency(state) ? presidencyFeedback(state.presidency.game).bonus : 0;
}

/** The classic card waiting for the president this turn, or null. */
export function presidentialCard(state: ConquestState): EventCard | null {
  const presidency = state.presidency;
  if (!presidency?.cardId || presidency.game.isGameOver) return null;
  const card = drawNationalCard(presidency.game);
  return card.id === presidency.cardId ? card : null;
}

function toTurnDecision(
  game: GameState,
  card: EventCard,
  decision: PresidentialDecision,
): TurnDecision | null {
  if ('choice' in decision) {
    if (card.isLaw || !card.choices[decision.choice]) return null;
    return { kind: 'choice', cardId: card.id, choiceIndex: decision.choice };
  }
  if (!card.isLaw) return null;
  const decisions = congressDecisions(game, card, decision);
  return decisions && { kind: 'congress', cardId: card.id, decisions };
}

export function presidentialDecisionError(
  state: ConquestState,
  decision: PresidentialDecision,
): 'no_presidency' | 'bad_decision' | null {
  const card = holdsPresidency(state) ? presidentialCard(state) : null;
  if (!card) return 'no_presidency';
  return toTurnDecision(state.presidency!.game, card, decision) ? null : 'bad_decision';
}

/** Answers this turn's classic card through the classic decision pipeline. */
export function resolvePresidentialDecision(
  state: ConquestState,
  decision: PresidentialDecision,
): ConquestState {
  const card = presidentialCard(state)!;
  const { game } = state.presidency!;
  const turnDecision = toTurnDecision(game, card, decision)!;
  const { state: decided } = resolveTurn(game, card, turnDecision);
  const next = { ...state, presidency: { ...state.presidency!, game: decided, cardId: null } };
  if (turnDecision.kind !== 'congress' || !state.politics) return next;
  const outcome = resolveCongressSession(game, card, turnDecision.decisions);
  return { ...next, log: [...next.log, lawNews(state.turn, card, outcome)] };
}

/** Ends the government; the country keeps its economy, but not the siege or the currency controls. */
function dropPresidency(state: ConquestState): ConquestState {
  const { presidency: _dropped, siege: _siege, ...rest } = state;
  const economy = nationalEconomy(state);
  return economy ? { ...rest, economy: { ...economy, controls: false } } : rest;
}

/** A new president inherits the prices and the dollar the country already has. */
export function inheritEconomy(game: GameState, { economy }: Pick<ConquestState, 'economy'>): GameState {
  if (!economy) return game;
  const { inflation, dollar } = economy;
  return { ...game, economic: { ...game.economic, inflation, currencyStrength: 100 - dollar } };
}

function startPresidency(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const president = characterOf(state.character)?.president && state.character;
  const game = initGame(
    PRESIDENCY_DIFFICULTY,
    Math.floor(rng() * 2 ** 31),
    'es',
    state.scenarioId,
    president,
  );
  return { ...next, presidency: { game: inheritEconomy(game, state), cardId: null, since: state.turn } };
}

/** Creates the national government when the player takes office and drops it when they leave. */
export function syncPresidency(state: ConquestState): ConquestState {
  const holds = holdsPresidency(state);
  if (holds && !state.presidency) return startPresidency(state);
  if (!holds && state.presidency) return dropPresidency(state);
  return state;
}

/** Leaves the next classic card pending for the president. */
export function drawPresidentialCard(state: ConquestState): ConquestState {
  const presidency = state.presidency;
  if (!presidency || !holdsPresidency(state) || presidency.game.isGameOver) return state;
  return { ...state, presidency: { ...presidency, cardId: drawNationalCard(presidency.game).id } };
}

/**
 * The waiting card is worked out from how the country is doing, so an action that moves the country can
 * leave the president with a card nobody can answer. Then another one is drawn.
 */
export function renewPresidentialCard(state: ConquestState): ConquestState {
  return state.presidency?.cardId && !presidentialCard(state) ? drawPresidentialCard(state) : state;
}

function oust(state: ConquestState): ConquestState {
  const { game } = state.presidency!;
  const shaken = shiftEverywhere(state, { support: -OUSTER_SUPPORT_LOSS });
  return dropPresidency({
    ...shaken,
    player: {
      ...shaken.player,
      office: 'civilian',
      candidacy: null,
      renown: clamp(shaken.player.renown - OUSTER_RENOWN_LOSS, 0, 100),
    },
    log: [...shaken.log, { turn: state.turn, kind: 'ousted', reason: game.gameOverReason ?? 'impeachment' }],
  });
}

function assassinate(state: ConquestState): ConquestState {
  return dropPresidency({
    ...state,
    player: { ...state.player, status: 'dead' },
    isOver: true,
    log: [...state.log, { turn: state.turn, kind: 'assassinated' }],
  });
}

/** The classic game ends with its calendar; here only the ballot, a revolt or a crisis takes the office away. */
function withoutLastTurn(game: GameState): GameState {
  if (game.gameOverReason !== 'term_complete') return game;
  return { ...game, isGameOver: false, gameOverReason: null };
}

/**
 * Closes the national turn: the classic game advances, approval moves the player's party in every
 * province, and a classic game over forces the player out of office
 * (or kills them, when the classic president is assassinated).
 */
export function runNationalTurn(state: ConquestState): ConquestState {
  if (!state.presidency) return state;
  if (!holdsPresidency(state)) return dropPresidency(state);
  const game = withoutLastTurn(endTurn(state.presidency.game));
  const advanced = { ...state, presidency: { ...state.presidency, game, cardId: null } };
  if (game.isGameOver) {
    return game.gameOverReason === 'assassinated' ? assassinate(advanced) : oust(advanced);
  }
  return shiftEverywhere(advanced, { support: presidencyFeedback(game).supportDelta });
}
