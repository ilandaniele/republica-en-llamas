import { shiftCareer } from '../../paths.js';
import type { ConquestState } from '../../types.js';
import { capitalCell, nationAt, nearestProvince } from '../grid.js';
import { placeHero } from '../hero.js';
import { warmTo } from '../nations.js';
import { holdsPresidency } from '../../presidency.js';
import { dealWorldCard, logWorld, updateWorld } from '../state.js';
import { EXPELLED_AT, isBorderClosed, lifeIn, livesAbroad, nationHere, updateLife } from './state.js';

export const EXPELLED_CARD = 'abroad_deported';
const BAN_TURNS = 12;
const SEAT_PAY = 4;
/** A councillor nobody remembers is replaced. */
const FAME_TO_KEEP_SEAT = 25;
/** With this much fame, a president of Argentina is good news over there. */
const BELOVED = 40;
const BELOVED_EVERY = 4;

/** Whoever is away is slowly forgotten, for good and for bad. */
function passTurnIn(state: ConquestState, nation: string): ConquestState {
  const { fame, attention, hasSeat } = lifeIn(state, nation);
  const isHere = nationHere(state) === nation;
  const faded = updateLife(state, nation, {
    fame: isHere ? fame : Math.max(0, fame - 1),
    attention: Math.max(0, attention - (isHere ? 4 : 7)),
  });
  if (!hasSeat) return faded;
  if (lifeIn(faded, nation).fame < FAME_TO_KEEP_SEAT)
    return logWorld(updateLife(faded, nation, { hasSeat: false }), 'abroad_seat_lost', { nation });
  return isHere ? { ...faded, player: shiftCareer(faded.player, { funds: SEAT_PAY }) } : faded;
}

function warmNeighbours(state: ConquestState): ConquestState {
  if (!holdsPresidency(state) || state.turn % BELOVED_EVERY) return state;
  return livesAbroad(state)
    .filter(([, { fame }]) => fame >= BELOVED)
    .reduce((next, [nation]) => warmTo(next, nation, 1), state);
}

/** Put on a plane: what was built in that country is lost, except that some still remember them. */
function expel(state: ConquestState, nation: string): ConquestState {
  const { cell } = state.world!.hero;
  const { fame } = lifeIn(state, nation);
  const abroad = {
    ...state.world!.abroad,
    [nation]: { fame: Math.floor(fame / 2), militancy: 0, attention: 0, bannedUntil: state.turn + BAN_TURNS },
  };
  const back = capitalCell(nearestProvince(cell));
  const sentHome = placeHero(updateWorld(state, { abroad, cards: [] }), back);
  const told = logWorld(warmTo(sentHome, nation, -5), 'abroad_expelled', { nation });
  return dealWorldCard(told, { id: EXPELLED_CARD, cell: back, nation });
}

/** What a turn does to the life the player has in the countries next door. */
export function runAbroad(state: ConquestState): ConquestState {
  const nation = nationAt(state.world!.hero.cell);
  const isUnwelcome =
    nation !== null && (lifeIn(state, nation).attention >= EXPELLED_AT || isBorderClosed(state, nation));
  const settled = isUnwelcome ? expel(state, nation) : state;
  return warmNeighbours(livesAbroad(settled).reduce((next, [id]) => passTurnIn(next, id), settled));
}
