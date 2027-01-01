import { ECONOMIC_MEASURE_IDS } from './measures.js';
import { CARD_REGISTRY } from '../events/index.js';
import { isRecord } from '../runValidation.js';
import { CONQUEST_PARTIES, CONQUEST_PROVINCE_IDS, CONQUEST_TRADES, OFFICE_LADDER } from './constants.js';
import { isCharacterId } from './characters.js';
import { withEconomyDefaults } from './economy.js';
import { CONQUEST_CARDS } from './events.js';
import { UNIT_TYPES, withForceDefaults } from './forces.js';
import { withLifeDefaults } from './life.js';
import { isLife, isLifeEntry } from './lifeChecks.js';
import { isProvinceId } from './multiplayer/schema.js';
import { withCareerDefaults } from './paths.js';
import { holdsPresidency, renewPresidentialCard, syncPresidency } from './presidency.js';
import { withPoliticsDefaults } from './politics/state.js';
import { isPolitics } from './politics/validate.js';
import { parseConquestRecord } from './replay.js';
import type { ConquestRecord } from './replay.js';
import { isCount, isName, isOneOf, isParty } from './saveChecks.js';
import { isScenarioId } from './scenarios.js';
import { CELLS_TO_RISE } from './uprising.js';
import { MAX_UNPAID_TURNS } from './voter.js';
import { parseStoryRecord } from './world/record.js';
import type { StoryRecord } from './world/record.js';
import { isWorld, isWorldEntry } from './world/validate.js';
import type { ConquestForce, ConquestState, ConquestStatus, CrisisStage } from './types.js';

/** A solo game as stored. Games begun before moves were recorded, or under older rules, cannot rank. */
export interface ConquestSave {
  game: ConquestState;
  record: ConquestRecord | StoryRecord | null;
}

type Json = Record<string, unknown>;

const FORCES: readonly ConquestForce[] = ['state', 'rebels', 'foreign', 'resistance'];
const STATUSES: readonly ConquestStatus[] = [
  'active',
  'resistance',
  'dead',
  'eliminated',
  'emigrated',
  'finished',
];
const CRISIS_STAGES: readonly CrisisStage[] = ['protests', 'riots', 'siege'];
const UPRISING_ENTRIES: readonly unknown[] = ['cells_exposed', 'rising', 'joined'];

const areNumbers = (values: Json, keys: readonly string[]) =>
  keys.every((key) => Number.isFinite(values[key]));
const areRecords = (values: Json, keys: readonly string[]) => keys.every((key) => isRecord(values[key]));
const areLists = (values: Json, keys: readonly string[]) => keys.every((key) => Array.isArray(values[key]));

/** Troops by type add up to the total; games from before types have only the total. */
function areUnits(units: unknown, troops: unknown): boolean {
  if (units === undefined) return true;
  if (!isRecord(units) || Object.keys(units).length !== UNIT_TYPES.length) return false;
  const counts = UNIT_TYPES.map((unit) => units[unit]);
  return counts.every(isCount) && (counts as number[]).reduce((sum, count) => sum + count, 0) === troops;
}

function isProvince(value: unknown, id: string): boolean {
  return (
    isRecord(value) &&
    value.id === id &&
    areNumbers(value, ['weight', 'unrest', 'baseUnrest']) &&
    isCount(value.troops) &&
    areUnits(value.units, value.troops) &&
    isParty(value.governor) &&
    isOneOf(FORCES, value.force) &&
    Array.isArray(value.adjacent) &&
    value.adjacent.every(isProvinceId) &&
    isRecord(value.support) &&
    areNumbers(value.support, CONQUEST_PARTIES)
  );
}

function isPlayer(value: Json): boolean {
  return (
    isName(value.name) &&
    isProvinceId(value.home) &&
    (value.party === null || isParty(value.party)) &&
    isOneOf(OFFICE_LADDER, value.office) &&
    (value.candidacy === null || isOneOf(OFFICE_LADDER, value.candidacy)) &&
    (value.reached === undefined || isOneOf(OFFICE_LADDER, value.reached)) &&
    Array.isArray(value.allies) &&
    value.allies.every(isParty) &&
    isOneOf(STATUSES, value.status) &&
    isOneOf(['none', ...CONQUEST_TRADES], value.path) &&
    areNumbers(value, ['funds', 'renown', 'security', 'supplies', 'rank', 'heat'])
  );
}

function isFoundedParty(value: unknown): boolean {
  return isRecord(value) && isName(value.name) && isName(value.color);
}

function isPendingEvent(value: unknown): boolean {
  if (value === null) return true;
  return (
    isRecord(value) && CONQUEST_CARDS.some((card) => card.id === value.cardId) && isProvinceId(value.province)
  );
}

function isNationalGovernment(value: unknown): boolean {
  return (
    isRecord(value) &&
    isCount(value.seed) &&
    isCount(value.turn) &&
    typeof value.isGameOver === 'boolean' &&
    areRecords(value, ['political', 'economic', 'congress', 'media', 'cardCooldowns']) &&
    areNumbers(value.political as Json, ['popularity', 'socialStability', 'mediaCredibility']) &&
    areNumbers(value.economic as Json, [
      'inflation',
      'publicDeficit',
      'marketConfidence',
      'currencyStrength',
      'foreignReserves',
      'gdpGrowth',
    ]) &&
    areNumbers(value.congress as Json, ['governmentSeats', 'oppositionSeats', 'independentSeats']) &&
    areLists(value, ['activeCrises', 'activeShocks', 'drawnCardIds', 'history', 'characters']) &&
    ['activeCrises', 'activeShocks', 'history', 'characters'].every((key) =>
      (value[key] as unknown[]).every(isRecord),
    )
  );
}

function isPresidency(value: unknown): boolean {
  return (
    value === undefined ||
    (isRecord(value) &&
      isCount(value.since) &&
      (value.cardId === null || typeof value.cardId === 'string') &&
      isNationalGovernment(value.game))
  );
}

function isEconomy(value: Json): boolean {
  return (
    areNumbers(value, ['inflation', 'dollar', 'unemployment']) &&
    typeof value.controls === 'boolean' &&
    isRecord(value.readyAt) &&
    Object.values(value.readyAt).every(Number.isFinite) &&
    Array.isArray(value.bills) &&
    value.bills.every(
      (bill) => isRecord(bill) && isOneOf(ECONOMIC_MEASURE_IDS, bill.measure) && isCount(bill.due),
    )
  );
}

function hasValidClock(game: Json): boolean {
  const { seed, rngStep, turn, turnLimit, electionEvery, actionPoints, score } = game;
  return (
    [seed, rngStep, turn, electionEvery, actionPoints, score].every(isCount) &&
    (turn as number) >= 1 &&
    (turnLimit === undefined || (isCount(turnLimit) && (turn as number) <= (turnLimit as number))) &&
    (electionEvery as number) >= 1 &&
    typeof game.warMode === 'boolean' &&
    typeof game.isOver === 'boolean'
  );
}

function isHousehold(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { unpaidTurns, voted } = value;
  return (
    isCount(unpaidTurns) &&
    (unpaidTurns as number) <= MAX_UNPAID_TURNS &&
    (voted === null || voted === 'blank' || isParty(voted))
  );
}

function hasValidExtras(game: Json): boolean {
  const { playerParty, customParties, scenarioId, siege, politics, life, household, character } = game;
  return (
    (playerParty === null || isFoundedParty(playerParty)) &&
    (customParties === undefined ||
      (isRecord(customParties) && Object.values(customParties).every(isFoundedParty))) &&
    (scenarioId === undefined || isScenarioId(scenarioId)) &&
    (character === undefined || isCharacterId(character)) &&
    (siege === undefined || typeof siege === 'boolean') &&
    (household === undefined || isHousehold(household)) &&
    (politics === undefined || isRecord(politics)) &&
    (life === undefined || isRecord(life))
  );
}

function hasValidTurmoil({ crisisTurns, cells, electionsFrom }: Json): boolean {
  return (
    (crisisTurns === undefined || isCount(crisisTurns)) &&
    (electionsFrom === undefined || isCount(electionsFrom)) &&
    (cells === undefined || (isCount(cells) && (cells as number) <= CELLS_TO_RISE))
  );
}

const isKnownLaw = (cardId: unknown) => typeof cardId === 'string' && !!CARD_REGISTRY.get(cardId)?.isLaw;

function isLogEntry(entry: unknown): boolean {
  if (isRecord(entry) && entry.kind === 'world') return isWorldEntry(entry);
  return (
    isRecord(entry) &&
    isCount(entry.turn) &&
    typeof entry.kind === 'string' &&
    (entry.unit === undefined || isOneOf(UNIT_TYPES, entry.unit)) &&
    (entry.kind !== 'crisis' || isOneOf(CRISIS_STAGES, entry.stage)) &&
    (entry.kind !== 'law' || isKnownLaw(entry.cardId)) &&
    (!UPRISING_ENTRIES.includes(entry.kind) || isProvinceId(entry.province)) &&
    isLifeEntry(entry)
  );
}

function hasValidStory({ pendingEvent, presidency, log, world }: Json): boolean {
  return (
    (world === undefined || isWorld(world)) &&
    isPendingEvent(pendingEvent) &&
    isPresidency(presidency) &&
    Array.isArray(log) &&
    log.every(isLogEntry)
  );
}

/** The living world used to end by the calendar; a game under way goes on without that last turn. */
function withoutLastTurn(state: ConquestState): ConquestState {
  if (!state.world || state.isOver) return state;
  const { turnLimit: _turnLimit, ...endless } = state;
  return endless;
}

/** Senators used to be deputies who had picked the other chamber. */
function withSenators(state: ConquestState): ConquestState {
  const isSenator = state.player.office === 'diputado' && state.world?.chamber === 'senado';
  return isSenator ? { ...state, player: { ...state.player, office: 'senador' } } : state;
}

/** A president without the office can neither answer the waiting card nor close the turn. */
const settlePresidency = (state: ConquestState): ConquestState =>
  holdsPresidency(state) ? renewPresidentialCard(state) : syncPresidency(state);

function parseGame(value: unknown): ConquestState | null {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.player)) return null;
  const { provinces } = value;
  if (!isRecord(provinces) || !CONQUEST_PROVINCE_IDS.every((id) => isProvince(provinces[id], id)))
    return null;
  if (!hasValidClock(value) || !hasValidExtras(value) || !hasValidTurmoil(value) || !hasValidStory(value))
    return null;
  const saved = value as unknown as ConquestState;
  const player = withCareerDefaults(saved.player);
  const game = withLifeDefaults(
    withPoliticsDefaults(withForceDefaults(withEconomyDefaults({ ...saved, player }))),
  );
  const isValid =
    isPlayer(game.player as unknown as Json) &&
    isEconomy(game.economy as unknown as Json) &&
    isPolitics(game.politics) &&
    isLife(game.life, game.player.path);
  return isValid ? settlePresidency(withoutLastTurn(withSenators(game))) : null;
}

/**
 * Reads an untrusted solo save, the bare state older versions stored included. A broken record, or one
 * from older rules, only costs the game its place in the ranking; a broken game is refused.
 */
export function parseConquestSave(value: unknown): ConquestSave | null {
  if (!isRecord(value)) return null;
  const isBareState = 'version' in value;
  const saved = isBareState ? value : value.game;
  const game = parseGame(saved);
  if (!game) return null;
  if (isBareState) return { game, record: null };
  return { game, record: game.world ? parseStoryRecord(value.record) : parseConquestRecord(value.record) };
}
