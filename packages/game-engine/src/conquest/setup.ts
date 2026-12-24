import { drawPresidentialCard, syncPresidency } from './presidency.js';
import { ELECTION_DISTRICTS } from '../electionNight.js';
import { PROVINCES } from '../world/constants.js';
import type { ProvinceId } from '../world/types.js';
import { clamp, createRng } from '../utils.js';
import { CONQUEST_ADJACENCY } from './adjacency.js';
import {
  AI_PARTIES,
  BASE_SUPPORT,
  CAPITAL,
  CONQUEST_DEFAULTS,
  SCENARIO_PRESIDENT_START,
  STRONGHOLDS,
  WORLD_CLOCK,
} from './constants.js';
import type { AiPartyId } from './constants.js';
import { startingEconomy } from './economy.js';
import { drawConquestEvent } from './events.js';
import { splitForces } from './forces.js';
import { withLifeDefaults } from './life.js';
import { CAREER_DEFAULTS } from './paths.js';
import { withPoliticsDefaults } from './politics/state.js';
import { CONQUEST_SCENARIOS } from './scenarios.js';
import type { ConquestScenario } from './scenarios.js';
import { withWorld } from './world/setup.js';
import { rollBetween, shiftSupport, supportLeader } from './support.js';
import type {
  ConquestOptions,
  ConquestPartyId,
  ConquestPlayer,
  ConquestProvince,
  ConquestState,
} from './types.js';

// The main game's six simulated provinces keep their documented base unrest here.
export const WORLD_PROVINCE_CODES: Record<string, ProvinceId> = {
  '06': 'buenos_aires',
  '14': 'cordoba',
  '82': 'santa_fe',
  '50': 'mendoza',
  '90': 'tucuman',
  '58': 'neuquen',
};

type Support = Record<ConquestPartyId, number>;

const STRONGHOLD_BONUS = 16;
/** Historical governors lead their province, only modestly above the era's national vote. */
const SCENARIO_GOVERNOR_BONUS = 4;

function initialSupport(id: string, rng: () => number): Support {
  let support = { ...BASE_SUPPORT };
  support = shiftSupport(support, STRONGHOLDS[id]!, STRONGHOLD_BONUS);
  for (const party of AI_PARTIES) support = shiftSupport(support, party, rollBetween(rng, -5, 5));
  return support;
}

const tenths = (value: number) => Math.round(value * 10) / 10;

/** A governor behind the leader meets them halfway and edges past; repeated until no party is ahead. */
function leadForGovernor(support: Support, governor: AiPartyId): Support {
  const rival = supportLeader(support, [governor]);
  const gap = support[rival] - support[governor];
  if (gap < 0) return support;
  const lift = Math.ceil((gap + 1) * 5) / 10;
  return leadForGovernor(
    { ...support, [governor]: tenths(support[governor] + lift), [rival]: tenths(support[rival] - lift) },
    governor,
  );
}

/** The era's national vote, nudged for the historical governor, who leads the province unless appointed. */
function scenarioSupport(scenario: ConquestScenario, governor: AiPartyId, rng: () => number): Support {
  let support: Support = shiftSupport({ ...scenario.support, player: 0 }, governor, SCENARIO_GOVERNOR_BONUS);
  for (const party of AI_PARTIES) {
    if (scenario.support[party] > 0) support = shiftSupport(support, party, rollBetween(rng, -5, 5));
  }
  return scenario.appointedGovernors ? support : leadForGovernor(support, governor);
}

function createProvince(
  id: string,
  weight: number,
  rng: () => number,
  scenario?: ConquestScenario,
): ConquestProvince {
  const historicalGovernor = scenario?.governors[id];
  const support =
    scenario && historicalGovernor
      ? scenarioSupport(scenario, historicalGovernor, rng)
      : initialSupport(id, rng);
  const worldProvince = WORLD_PROVINCE_CODES[id];
  const baseUnrest = worldProvince ? PROVINCES[worldProvince].baseUnrest : rollBetween(rng, 15, 35);
  const province: ConquestProvince = {
    id,
    weight,
    adjacent: CONQUEST_ADJACENCY[id] ?? [],
    governor: historicalGovernor ?? supportLeader(support),
    support,
    unrest: clamp(baseUnrest + (scenario?.unrest ?? 0) + rollBetween(rng, -5, 10), 0, 100),
    baseUnrest,
    force: 'state',
    troops: 2 + Math.min(6, Math.round(weight / 20)) + rollBetween(rng, 0, 2),
  };
  return { ...province, units: splitForces(province) };
}

export function isConquestProvince(id: string): boolean {
  return ELECTION_DISTRICTS.some(([districtId]) => districtId === id);
}

export function civilian(options: Pick<ConquestOptions, 'playerName' | 'home'>): ConquestPlayer {
  return {
    name: options.playerName.trim().slice(0, 24) || 'Ciudadano',
    home: options.home,
    party: null,
    office: 'civilian',
    candidacy: null,
    allies: [],
    funds: CONQUEST_DEFAULTS.funds,
    renown: 0,
    security: CONQUEST_DEFAULTS.security,
    supplies: 0,
    status: 'active',
    ...CAREER_DEFAULTS,
  };
}

/** The era's sitting president, already in office in the capital. */
function sittingPresident(scenario: ConquestScenario): ConquestPlayer {
  const { name, party, allies } = scenario.president;
  return {
    name,
    home: CAPITAL,
    party,
    office: 'presidente',
    candidacy: null,
    allies: [...allies],
    supplies: 0,
    status: 'active',
    ...CAREER_DEFAULTS,
    ...SCENARIO_PRESIDENT_START,
  };
}

/** Whether the player is the era's own president, even after leaving office. */
export const beganAsPresident = ({ scenarioId, player }: ConquestState): boolean =>
  !!scenarioId && CONQUEST_SCENARIOS[scenarioId].president.name === player.name;

/** Only a voter's game keeps track of the household. */
const householdFor = (startAs: ConquestOptions['startAs']): Pick<ConquestState, 'household'> =>
  startAs === 'voter' ? { household: { unpaidTurns: 0, voted: null } } : {};

/** The scenario a game asks for, or an error for one that does not exist. */
function scenarioOf({ scenarioId }: ConquestOptions): ConquestScenario | undefined {
  if (scenarioId === undefined) return undefined;
  if (!Object.hasOwn(CONQUEST_SCENARIOS, scenarioId)) {
    throw new Error(`Unknown scenario: ${String(scenarioId)}`);
  }
  return CONQUEST_SCENARIOS[scenarioId];
}

const isWorldGame = ({ world, startAs }: ConquestOptions): boolean => !!world && startAs !== 'voter';

/** How long the game lasts and how often the country votes. */
function clockFor(options: ConquestOptions): Pick<ConquestState, 'turnLimit' | 'electionEvery'> {
  const clock = isWorldGame(options) ? WORLD_CLOCK : CONQUEST_DEFAULTS;
  return {
    turnLimit: options.turnLimit ?? clock.turnLimit,
    electionEvery: options.electionEvery ?? clock.electionEvery,
  };
}

export function createConquestGame(seed: number, options: ConquestOptions): ConquestState {
  if (!isConquestProvince(options.home)) throw new Error(`Unknown province: ${options.home}`);
  const { scenarioId } = options;
  const scenario = scenarioOf(options);
  const rng = createRng(seed);
  const provinces = Object.fromEntries(
    ELECTION_DISTRICTS.map(([id, , weight]) => [id, createProvince(id, weight, rng, scenario)]),
  );
  const asPresident = scenario && options.startAs === 'president';
  const game = withPoliticsDefaults({
    version: 1,
    seed,
    rngStep: 0,
    turn: 1,
    ...clockFor(options),
    warMode: options.warMode ?? false,
    actionPoints: CONQUEST_DEFAULTS.actionPoints,
    score: 0,
    provinces,
    player: asPresident ? sittingPresident(scenario) : civilian(options),
    playerParty: null,
    ...householdFor(options.startAs),
    ...(scenarioId && { scenarioId }),
    ...(scenario?.customParties && { customParties: scenario.customParties }),
    pendingEvent: null,
    economy: startingEconomy(scenarioId),
    log: [],
    isOver: false,
  });
  const settled = withLifeDefaults(game);
  const living = isWorldGame(options) ? withWorld(settled) : settled;
  if (asPresident) return drawPresidentialCard(syncPresidency(living));
  return options.openingCard ? drawConquestEvent(living) : living;
}
