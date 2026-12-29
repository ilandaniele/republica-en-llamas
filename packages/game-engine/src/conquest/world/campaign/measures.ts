import { OFFICE_LADDER } from '../../constants.js';
import { needsSection } from '../../politics/section.js';
import { holdsPresidency } from '../../presidency.js';
import { supportLeader } from '../../support.js';
import type { ConquestLogEntry, ConquestState } from '../../types.js';
import { unrestLevel } from '../../crisis.js';
import { livingPoints } from '../../voter.js';
import { unitsOf } from '../state.js';
import type { GoalId } from './types.js';

const flag = (isTrue: boolean): number => Number(isTrue);

function strongholds({ player, provinces }: ConquestState): number {
  const { party } = player;
  if (!party) return 0;
  return Object.values(provinces).filter(({ support }) => supportLeader(support) === party).length;
}

const homeSupport = ({ player, provinces }: ConquestState): number =>
  player.party ? provinces[player.home]!.support[player.party] : 0;

/** What only whoever governs can show; nothing before that. */
const inOffice =
  (measure: (state: ConquestState) => number) =>
  (state: ConquestState): number =>
    holdsPresidency(state) && state.presidency ? measure(state) : 0;

const isPresidentialWin = (entry: ConquestLogEntry): boolean =>
  (entry.kind === 'reelection' || entry.kind === 'election') && entry.won && entry.office === 'presidente';

/** What the player has of everything a goal can count. */
export const MEASURES: Record<GoalId, (state: ConquestState) => number> = {
  trip: ({ world }) => flag(world!.hero.trail !== undefined),
  renown: ({ player }) => player.renown,
  funds: ({ player }) => player.funds,
  security: ({ player }) => player.security,
  rank: ({ player }) => player.rank,
  party: ({ player }) => flag(player.party !== null),
  section: (state) => flag(state.player.party !== null && !needsSection(state)),
  office: ({ player }) => OFFICE_LADDER.indexOf(player.office),
  home: homeSupport,
  strongholds,
  allies: ({ player }) => player.allies.length,
  turns: ({ turn }) => turn - 1,
  ballot: ({ household, politics }) => flag(!!(politics?.vote ?? household?.voted)),
  living: (state) => (state.household ? livingPoints(state) : 0),
  group: ({ world }) => flag(!!world!.group),
  arms: ({ world }) => world!.arms,
  zones: ({ world }) => world!.group?.zones.length ?? 0,
  bands: (state) => unitsOf(state, 'resistance').length,
  approval: inOffice(({ presidency }) => presidency!.game.political.popularity),
  laws: inOffice(({ world }) => flag(!!world!.vote?.passed)),
  techs: ({ world }) => world!.research.done.length,
  treaties: ({ world }) =>
    Object.values(world!.nations).reduce((sum, { treaties }) => sum + treaties.length, 0),
  calm: ({ provinces }) =>
    Object.values(provinces).filter((province) => unrestLevel(province) === 'calm').length,
  reserves: inOffice(({ presidency }) => presidency!.game.economic.foreignReserves),
  reelected: ({ log }) => flag(log.some(isPresidentialWin)),
};
