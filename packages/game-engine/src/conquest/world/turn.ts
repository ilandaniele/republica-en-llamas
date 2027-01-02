import { byText } from '../../utils.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestLogEntry, ConquestState } from '../types.js';
import { rebelBase } from '../war.js';
import {
  alignFlags,
  clearArrivals,
  recallArmies,
  continueMarches,
  musterArmies,
  restUnits,
  runArmies,
  runSieges,
} from './armies.js';
import { runAbroad } from './abroad/turn.js';
import { dealAtomCards } from './atom/cards.js';
import { seatCell } from './atom/state.js';
import { runAtom } from './atom/turn.js';
import { runAttacks } from './attacks.js';
import { MAX_TURN_CARDS, dealTurnCards, isFirstTime, meetSomeone } from './cards/index.js';
import { runDecrees } from './decrees.js';
import { sleep } from './energy.js';
import { runNations, runRelations } from './diplomacy.js';
import { runFaiths } from './faith.js';
import { runFlashpoints } from './flashpoints.js';
import { runZones } from './group.js';
import { isInside, runJail } from './jail.js';
import { runTurf } from './turf.js';
import { capitalCell } from './grid.js';
import { placeHero, resumeJourney } from './hero.js';
import { dealRobbery } from './robbery.js';
import { chooseTechnology, openTechnologies, runResearch } from './tech.js';
import { updateWorld } from './state.js';

const MEMORY_TURNS = 10;
/** News the game keeps, so that an endless one still fits in its save. */
const CHRONICLE_LENGTH = 120;
/** Ballots won stay for good: the end of the story tells them. */
const isMilestone = (entry: ConquestLogEntry) => entry.kind === 'election' && entry.won;

/** The computer's president picks a project when the laboratories are idle. */
function directResearch(state: ConquestState): ConquestState {
  const open = openTechnologies(state).filter(({ branch }) => branch !== 'atomic');
  if (holdsPresidency(state) || state.world!.research.current || !open.length) return state;
  const next = [...open].sort((a, b) => a.cost - b.cost || byText(a.id, b.id))[state.turn % open.length]!;
  return chooseTechnology(state, next.id);
}

/** What everyone else does when the turn closes: armies, laboratories, embassies and communities. */
export function runWorld(state: ConquestState): ConquestState {
  const quiet = updateWorld(state, { scenes: [] });
  const fought = runTurf(
    runZones(runSieges(clearArrivals(runArmies(musterArmies(restUnits(recallArmies(alignFlags(quiet)))))))),
  );
  return runRelations(runFaiths(runDecrees(runResearch(directResearch(fought)))));
}

/** Old scars heal and cards dealt long ago may come up again. */
function forgetPast(state: ConquestState): ConquestState {
  const { scars, dealt } = state.world!;
  return updateWorld(state, {
    scars: scars.filter(({ until }) => until > state.turn),
    dealt: Object.fromEntries(
      Object.entries(dealt).filter(([id, turn]) => state.turn - turn < MEMORY_TURNS || isFirstTime(id)),
    ),
  });
}

function trimChronicle(state: ConquestState): ConquestState {
  const old = state.log.length - CHRONICLE_LENGTH;
  if (old <= 0) return state;
  return { ...state, log: state.log.filter((entry, index) => index >= old || isMilestone(entry)) };
}

/** Taking office, or losing it to an uprising, moves the player: to the Casa Rosada, or to wherever the resistance gathers. */
function relocate(state: ConquestState, before: ConquestState): ConquestState {
  if (holdsPresidency(state) && !holdsPresidency(before)) return placeHero(state, seatCell(state));
  const wasToppled = holdsPresidency(before) && state.player.status === 'resistance';
  return wasToppled ? placeHero(state, capitalCell(rebelBase(state))) : state;
}

/** Inside, only life in prison and the bomb find the player. */
const REACHES_A_CELL = /^(jail|bomb)_/;

/** Only so many cards fit on the table; the rest go back to the deck as if nobody had seen them. */
function setTable(state: ConquestState): ConquestState {
  const { cards, dealt } = state.world!;
  const reachable = isInside(state) ? cards.filter(({ id }) => REACHES_A_CELL.test(id)) : cards;
  const table = reachable.slice(0, MAX_TURN_CARDS);
  const left = new Set(cards.filter((card) => !table.includes(card)).map(({ id }) => id));
  if (!left.size) return state;
  return updateWorld(state, {
    cards: table,
    dealt: Object.fromEntries(Object.entries(dealt).filter(([id]) => !left.has(id))),
  });
}

/** The new turn: whoever was on the way keeps going, and the world puts its cards on the table. */
export function openWorldTurn(state: ConquestState, before: ConquestState): ConquestState {
  const slept = sleep(state, before.actionPoints);
  const settled = runJail(relocate(alignFlags(forgetPast(trimChronicle(slept))), before));
  const lived = runAtom(runAbroad(settled));
  if (lived.isOver) return lived;
  const travelled = resumeJourney(continueMarches(lived));
  const hasArrived = before.world!.hero.target !== undefined && travelled.world!.hero.target === undefined;
  const dealt = runNations(runFlashpoints(dealTurnCards(dealRobbery(runAttacks(dealAtomCards(travelled))))));
  const table = setTable(dealt);
  return hasArrived && !isInside(table) ? meetSomeone(table) : table;
}
