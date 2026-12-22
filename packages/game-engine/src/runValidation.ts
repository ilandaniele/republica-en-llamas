import { GAME_OVER, HISTORICAL_SCENARIOS } from './constants.js';
import { CONGRESS_ACTIONS, CONGRESS_ACTION_POINTS, type LawResponse } from './congressSession.js';
import { isPresidentId } from './presidents.js';
import { isCareerStartOffice } from './career.js';
import { isPressAction, PRESS_COOLDOWN_TURNS } from './media.js';
import type { RunConfig, RunDecision, TurnDecision } from './run.js';

export const MAX_RUN_DECISIONS = 200;
const LAW_RESPONSES: LawResponse[] = ['promulgate', 'veto', 'consulta'];
const MAX_RANKED_TURNS = GAME_OVER.MAX_TURNS + GAME_OVER.LAME_DUCK_TURNS;
export const MAX_RANKED_RUN_DECISIONS = MAX_RANKED_TURNS + Math.ceil(MAX_RANKED_TURNS / PRESS_COOLDOWN_TURNS);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validCareerConfig(value: Record<string, unknown>): boolean {
  return (
    value.careerStart === undefined ||
    (isCareerStartOffice(value.careerStart) && !value.crisisExpress && !value.scenarioId)
  );
}

function validScenario(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && Object.hasOwn(HISTORICAL_SCENARIOS, value))
  );
}

export function isRunConfig(value: unknown): value is RunConfig {
  if (!isRecord(value)) return false;
  return (
    Number.isSafeInteger(value.seed) &&
    (value.seed as number) >= 0 &&
    ['easy', 'normal', 'hard', 'crisis'].includes(value.difficulty as string) &&
    validCareerConfig(value) &&
    (value.language === undefined || value.language === 'es' || value.language === 'en') &&
    (value.crisisExpress === undefined || typeof value.crisisExpress === 'boolean') &&
    (value.presidentId === undefined || isPresidentId(value.presidentId)) &&
    validScenario(value.scenarioId)
  );
}

function isCongressDecisions(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { actions, swingChoices, withdraw, response } = value;
  return (
    (withdraw === undefined || typeof withdraw === 'boolean') &&
    (response === undefined || LAW_RESPONSES.includes(response as LawResponse)) &&
    Array.isArray(actions) &&
    actions.length <= CONGRESS_ACTION_POINTS + 1 &&
    actions.every((action) => typeof action === 'string' && Object.hasOwn(CONGRESS_ACTIONS, action)) &&
    Array.isArray(swingChoices) &&
    swingChoices.length <= 3 &&
    swingChoices.every((choice) => ['accept', 'refuse', 'decide'].includes(choice))
  );
}

function isCardDecision(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && typeof value.cardId === 'string' && value.cardId.length <= 160;
}

export function isRunDecision(value: unknown): value is RunDecision {
  return (
    isTurnDecision(value) || (isCardDecision(value) && value.kind === 'press' && isPressAction(value.action))
  );
}

export function isTurnDecision(value: unknown): value is TurnDecision {
  if (!isCardDecision(value)) return false;
  if (value.kind === 'timeout') return true;
  if (value.kind === 'choice')
    return (
      Number.isSafeInteger(value.choiceIndex) &&
      (value.choiceIndex as number) >= 0 &&
      (value.choiceIndex as number) < 4
    );
  return value.kind === 'congress' && isCongressDecisions(value.decisions);
}

export function normalizeDecision(decision: RunDecision): RunDecision {
  const { cardId } = decision;
  switch (decision.kind) {
    case 'choice':
      return { kind: 'choice', cardId, choiceIndex: decision.choiceIndex };
    case 'congress': {
      const { actions, swingChoices, withdraw, response } = decision.decisions;
      return {
        kind: 'congress',
        cardId,
        decisions: {
          actions: [...actions],
          swingChoices: [...swingChoices],
          ...(withdraw ? { withdraw } : {}),
          ...(response ? { response } : {}),
        },
      };
    }
    case 'press':
      return { kind: 'press', cardId, action: decision.action };
    case 'timeout':
      return { kind: 'timeout', cardId };
  }
}
