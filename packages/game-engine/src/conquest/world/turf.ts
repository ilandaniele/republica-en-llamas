import { byText } from '../../utils.js';
import { provinceCrime } from '../crime.js';
import { holdsPresidency } from '../presidency.js';
import { existsBy } from '../scenarios.js';
import { stepRng } from '../support.js';
import type { ConquestState } from '../types.js';
import { MAX_GRIP, gripIn, grippedBy, withGrip } from './grip.js';
import { groupOf } from './group.js';
import type { GroupSide } from './group.js';
import { nearestProvince } from './grid.js';
import { rivalName } from './rivals.js';
import { logWorld, unitsOf, updateWorld } from './state.js';
import type { WorldNews } from './types.js';

/** Crime from which a gang puts down roots, and under which it loses its corners. */
const FERTILE = 46;
const BARREN = 30;
const BIRTHPLACE = 56;
const GROWS = 0.1;
const SPREADS = 0.05;
const FADES = 0.22;
const IS_BORN = 0.07;
const FIRST_GANG_TURN = 8;

/** Since then the city of the river lives with gangs that sell on its corners. */
const FIRST_MODERN_GANG = 2010;
const GANG_CITY = '82';
const FIRST_GRIP = 2;

const tell = (state: ConquestState, news: WorldNews, province: string) => logWorld(state, news, { province });

/** Changes how present a group is in a province. */
export function shiftGrip(
  state: ConquestState,
  side: GroupSide,
  province: string,
  by: number,
): ConquestState {
  const group = groupOf(state, side);
  if (!group) return state;
  const next = withGrip(group, province, gripIn(group, province) + by);
  return updateWorld(state, { [side === 'resistance' ? 'group' : 'rival']: next });
}

/** A gang without ground of its own: it only sells on the corners and charges for looking after them. */
export const plantGang = (state: ConquestState, province: string, grip: number): ConquestState =>
  updateWorld(state, {
    rival: withGrip({ kind: 'cartel', name: rivalName(state), zones: [] }, province, grip),
  });

/** Some games begin with the gangs already there. */
export function withGangs(state: ConquestState): ConquestState {
  if (!state.world || state.world.rival || !existsBy(state, FIRST_MODERN_GANG)) return state;
  return plantGang(state, GANG_CITY, FIRST_GRIP);
}

const isPatrolled = (state: ConquestState, province: string): boolean =>
  unitsOf(state, 'state').some(
    ({ type, cell }) => ['police', 'gendarmerie'].includes(type) && nearestProvince(cell) === province,
  );

/** One turn of the gang in one province: it digs in, moves next door or loses the corner. */
function runCorner(state: ConquestState, province: string, luck: number): ConquestState {
  const grip = gripIn(state.world!.rival, province);
  const crime = provinceCrime(state, province);
  if (isPatrolled(state, province) || crime < BARREN) {
    if (luck >= FADES) return state;
    return tell(shiftGrip(state, 'rebels', province, -1), grip === 1 ? 'gang_gone' : 'gang_weaker', province);
  }
  if (crime < FERTILE) return state;
  if (grip < MAX_GRIP)
    return luck < GROWS ? tell(shiftGrip(state, 'rebels', province, 1), 'gang_deeper', province) : state;
  const next = state.provinces[province]!.adjacent.find(
    (id) => !gripIn(state.world!.rival, id) && provinceCrime(state, id) >= FERTILE,
  );
  return next && luck < SPREADS ? tell(shiftGrip(state, 'rebels', next, 1), 'gang_seen', next) : state;
}

const roughest = (state: ConquestState): string =>
  Object.keys(state.provinces).sort(
    (a, b) => provinceCrime(state, b) - provinceCrime(state, a) || byText(a, b),
  )[0]!;

/** Where nobody answers for the street, somebody ends up selling its safety. */
function hatchGang(state: ConquestState, luck: number): ConquestState {
  const birthplace = roughest(state);
  const isRipe = state.turn >= FIRST_GANG_TURN && provinceCrime(state, birthplace) >= BIRTHPLACE;
  return isRipe && luck < IS_BORN ? tell(plantGang(state, birthplace, 1), 'gang_seen', birthplace) : state;
}

/** Closing the turn, the gangs of the neighbourhoods grow with crime and fade with patrols. */
export function runTurf(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const { rival } = rolled.world!;
  if (!rival) return hatchGang(rolled, rng());
  return grippedBy(rival).reduce((next, province) => runCorner(next, province, rng()), rolled);
}

/** The province where the gang matters most to the player: the worst one for a president, their own for the rest. */
export function gangGround(state: ConquestState): { province: string; grip: number } | null {
  const { rival, hero } = state.world!;
  const held = holdsPresidency(state) ? grippedBy(rival) : [nearestProvince(hero.cell)];
  const [province] = [...held].sort((a, b) => gripIn(rival, b) - gripIn(rival, a));
  const grip = province ? gripIn(rival, province) : 0;
  return grip ? { province: province!, grip } : null;
}
