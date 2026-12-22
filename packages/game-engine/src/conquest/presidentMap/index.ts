import { partyForPresident } from '../../parties.js';
import type { PartyId } from '../../parties.js';
import type { GameOverReason, GameState, TurnEvent } from '../../types.js';
import { clamp } from '../../utils.js';
import { CAPITAL, REBELLION_UNREST } from '../constants.js';
import { splitForces } from '../forces.js';
import { CONQUEST_SCENARIOS } from '../scenarios.js';
import { WORLD_PROVINCE_CODES, createConquestGame } from '../setup.js';
import { shiftSupport, supportLeader } from '../support.js';
import type { ConquestPartyId, ConquestProvince, ConquestState } from '../types.js';
import { cardProvince } from './cardPlaces.js';

export { cardProvince } from './cardPlaces.js';

const MAP_PARTIES: Record<PartyId, ConquestPartyId> = {
  libertario: 'libertarios',
  peronista: 'pj',
  pro: 'pro',
  izquierda: 'izquierda',
  federal: 'provinciales',
};

/** A government its voters approve of at this level holds exactly its party's usual vote. */
const NEUTRAL_APPROVAL = 35;
const SUPPORT_PER_APPROVAL = 0.6;
/** A decision weighs more where it happened, and people forget a little of it every turn. */
const LOCAL_SUPPORT = 0.8;
const LOCAL_UNREST = 0.8;
const MEMORY = 0.9;
const MAX_LOCAL_SHIFT = 20;

const MALVINAS_FRONT = '94';
/** The islands' front is lost to the map once the war is going this badly. */
const FRONT_LOST = -40;

/** Endings in which the angriest provinces stop answering to the government. */
const REVOLT_ENDINGS: ReadonlySet<GameOverReason> = new Set([
  'hyperinflation',
  'socialCollapse',
  'nuclear_annihilation',
  'assassinated',
]);

interface LocalMark {
  support: number;
  unrest: number;
}

function presidentParty({ activeScenario, presidentId }: GameState): ConquestPartyId | null {
  if (activeScenario) return CONQUEST_SCENARIOS[activeScenario].president.party;
  const party = partyForPresident(presidentId);
  return party ? MAP_PARTIES[party] : null;
}

/** What past decisions left in the province where each one happened. */
function localMarks(history: readonly TurnEvent[], turn: number): Record<string, LocalMark> {
  const marks: Record<string, LocalMark> = {};
  for (const { cardId, effectsApplied, turn: decidedOn } of history) {
    const province = cardProvince(cardId);
    const weight = MEMORY ** Math.max(0, turn - decidedOn - 1);
    const mark = marks[province] ?? { support: 0, unrest: 0 };
    marks[province] = {
      support: mark.support + (effectsApplied.popularityDelta ?? 0) * LOCAL_SUPPORT * weight,
      unrest: mark.unrest - (effectsApplied.stabilityDelta ?? 0) * LOCAL_UNREST * weight,
    };
  }
  return marks;
}

const localShift = (value = 0) => clamp(value, -MAX_LOCAL_SHIFT, MAX_LOCAL_SHIFT);

/** The six provinces the classic game simulates show their real unrest; the rest follow the same rule at once. */
function provinceUnrest(game: GameState, { id, unrest }: ConquestProvince, mark?: LocalMark): number {
  const simulated = WORLD_PROVINCE_CODES[id];
  const real = simulated && game.world?.provinces[simulated];
  if (real !== undefined) return Math.round(real);
  const mood = (100 - game.political.socialStability + unrest) / 2;
  return Math.round(clamp(mood + localShift(mark?.unrest), 0, 100));
}

function provinceForce(game: GameState, id: string, unrest: number): ConquestProvince['force'] {
  const war = game.world?.war;
  const frontLost = game.gameOverReason === 'military_defeat' || (war && war.progress <= FRONT_LOST);
  if (id === MALVINAS_FRONT && frontLost && war?.front !== 'foreign') return 'foreign';
  const revolt = game.gameOverReason && REVOLT_ENDINGS.has(game.gameOverReason);
  return revolt && unrest >= REBELLION_UNREST && id !== CAPITAL ? 'rebels' : 'state';
}

/**
 * The classic president's country on the Conquest map. It is only a picture, worked out from the classic
 * game every time: nothing here is saved or played. Each province takes the colour of who would win it today.
 */
export function presidentMap(game: GameState, cardId?: string): ConquestState {
  const base = createConquestGame(game.seed, {
    playerName: '',
    home: CAPITAL,
    ...(game.activeScenario && { scenarioId: game.activeScenario }),
  });
  const party = presidentParty(game);
  const marks = localMarks(game.history, game.turn);
  const approval = (game.political.popularity - NEUTRAL_APPROVAL) * SUPPORT_PER_APPROVAL;

  const front = game.world?.war?.front === 'malvinas' ? game.world.war : null;

  const provinces = Object.fromEntries(
    Object.values(base.provinces).map((province) => {
      const mark = marks[province.id];
      const support = party
        ? shiftSupport(province.support, party, approval + localShift(mark?.support))
        : province.support;
      const unrest = provinceUnrest(game, province, mark);
      const force = provinceForce(game, province.id, unrest);
      const troops = front && province.id === MALVINAS_FRONT ? Math.round(front.troops) : province.troops;
      const drawn = { ...province, support, governor: supportLeader(support), unrest, force, troops };
      return [province.id, { ...drawn, units: splitForces(drawn) }];
    }),
  );

  return {
    ...base,
    turn: game.turn,
    warMode: front !== null || Object.values(provinces).some(({ force }) => force !== 'state'),
    provinces,
    player: { ...base.player, party, office: 'presidente' },
    pendingEvent: cardId && !game.isGameOver ? { cardId, province: cardProvince(cardId) } : null,
    isOver: game.isGameOver,
  };
}

export interface CountryMood {
  /** Provinces where the president's party would win today. */
  won: number;
  /** Provinces on the brink of revolt. */
  boiling: number;
  total: number;
}

/** The map in three figures, for a glance or for whoever cannot see it. */
export function countryMood({ provinces, player }: ConquestState): CountryMood {
  const all = Object.values(provinces);
  return {
    won: all.filter(({ governor }) => governor === player.party).length,
    boiling: all.filter(({ unrest }) => unrest >= REBELLION_UNREST).length,
    total: all.length,
  };
}
