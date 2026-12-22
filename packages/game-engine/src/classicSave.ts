import type { RunConfig, RunDecision } from './run.js';
import {
  isRecord,
  isRunConfig,
  isRunDecision,
  MAX_RUN_DECISIONS,
  normalizeDecision,
} from './runValidation.js';

const MAX_TICKET_LENGTH = 64;

export const RUN_MODES = ['classic', 'career'] as const;
/** Each mode keeps its own run in progress. */
export type RunMode = (typeof RUN_MODES)[number];

export function isRunMode(value: unknown): value is RunMode {
  return RUN_MODES.some((mode) => mode === value);
}

/** A career stays one after reaching the presidency. */
export function runModeOf({ careerStart }: RunConfig): RunMode {
  return careerStart ? 'career' : 'classic';
}

/** A classic or career run in progress. Replaying the decisions rebuilds everything else. */
export interface ClassicSave {
  version: 1;
  config: RunConfig;
  /** What lets the finished run enter the ranking; null when it is played outside of it. */
  ticketId: string | null;
  isCounterfactual: boolean;
  decisions: RunDecision[];
}

function normalizeConfig(config: RunConfig): RunConfig {
  const { seed, difficulty, language, scenarioId, crisisExpress, presidentId, careerStart } = config;
  return {
    seed,
    difficulty,
    ...(language && { language }),
    ...(presidentId && { presidentId }),
    ...(careerStart && { careerStart }),
    scenarioId: scenarioId ?? null,
    crisisExpress: crisisExpress ?? false,
  };
}

function isTicketId(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && value.length <= MAX_TICKET_LENGTH);
}

/** Reads an untrusted save. Equal runs always come out as equal JSON. */
export function parseClassicSave(value: unknown): ClassicSave | null {
  if (!isRecord(value)) return null;
  const { version, config, ticketId, isCounterfactual, decisions } = value;
  if (
    version !== 1 ||
    !isRunConfig(config) ||
    !isTicketId(ticketId) ||
    typeof isCounterfactual !== 'boolean' ||
    !Array.isArray(decisions) ||
    decisions.length > MAX_RUN_DECISIONS ||
    !decisions.every(isRunDecision)
  )
    return null;
  return {
    version,
    config: normalizeConfig(config),
    ticketId,
    isCounterfactual,
    decisions: decisions.map(normalizeDecision),
  };
}
