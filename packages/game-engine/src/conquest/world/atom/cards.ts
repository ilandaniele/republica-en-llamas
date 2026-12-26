import { holdsPresidency } from '../../presidency.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { capitalCell, cellDistance, nearestProvince } from '../grid.js';
import { dealWorldCard } from '../state.js';
import { hasTech } from '../tech.js';
import type { WorldCard, WorldLogEntry, WorldNews } from '../types.js';
import { LAB_CELL } from './programme.js';
import { READY, atomOf } from './state.js';

const EARSHOT = 3;
const ASHES = 55;
const SICK = 50;
const BRINK_CARD_RUNG = 3;
const WATCHED = 45;

const rested = ({ world, turn }: ConquestState, id: string, turns: number): boolean =>
  turn - (world!.dealt[id] ?? -turns) >= turns;

/** What the paper of this same turn says. */
const todays = (state: ConquestState, news: WorldNews): WorldLogEntry | undefined =>
  state.log.find(
    (entry): entry is WorldLogEntry =>
      entry.kind === 'world' && entry.news === news && entry.turn === state.turn,
  );

/** The siren sounds different at the palace, in the city it points at and in front of a radio. */
function sirenCard(state: ConquestState): WorldCard | null {
  const { incoming } = atomOf(state);
  if (!incoming) return null;
  if (holdsPresidency(state)) return { id: 'bomb_incoming', ...incoming };
  const isTarget = cellDistance(state.world!.hero.cell, incoming.cell) <= EARSHOT;
  return { id: isTarget ? 'bomb_siren' : 'bomb_radio', ...incoming };
}

/** Whoever is under a missile hears about it as soon as it takes off. */
export function soundSiren(state: ConquestState): ConquestState {
  const card = sirenCard(state);
  return card ? dealWorldCard(state, card) : state;
}

function aftermathCard(state: ConquestState): WorldCard | null {
  const { cell } = state.world!.hero;
  const ruined = todays(state, 'city_erased')?.province;
  if (ruined && holdsPresidency(state)) return { id: 'atom_aftermath', cell: capitalCell(ruined) };
  const ash = atomOf(state).fallout[nearestProvince(cell)] ?? 0;
  return ash >= ASHES && rested(state, 'atom_ash_rain', 6) ? { id: 'atom_ash_rain', cell } : null;
}

function worldCard(state: ConquestState): WorldCard | null {
  const nation = todays(state, 'capital_lost')?.nation;
  return nation ? { id: 'bomb_world', cell: state.world!.hero.cell, nation } : null;
}

const sickCard = (state: ConquestState): WorldCard | null =>
  atomOf(state).dose >= SICK && rested(state, 'atom_sick', 3)
    ? { id: 'atom_sick', cell: state.world!.hero.cell }
    : null;

function brinkCard(state: ConquestState): WorldCard | null {
  const { standoff } = atomOf(state);
  if (!holdsPresidency(state) || !standoff || standoff.rung < BRINK_CARD_RUNG) return null;
  const { nation, rival } = standoff;
  return rested(state, 'bomb_brink', 6)
    ? { id: 'bomb_brink', cell: state.world!.hero.cell, nation, rival }
    : null;
}

const LAB_CHANCE = 0.3;
const LAB_REST = 8;

/** The laboratory gives trouble of its own while it works. */
function laboratoryCards(state: ConquestState, luck: number): string[] {
  const { progress, suspicion, tested, warheads, alarm } = atomOf(state);
  if (progress === null) {
    const isTempted =
      hasTech(state, 'nuclear_power') && !warheads && state.world!.dealt.atom_physicists === undefined;
    return isTempted && luck < LAB_CHANCE ? ['atom_physicists'] : [];
  }
  if (progress >= READY && !tested) return ['atom_ready'];
  if (warheads && alarm >= 30 && luck < LAB_CHANCE / 2) return ['atom_summit'];
  if (tested || luck > LAB_CHANCE) return [];
  return suspicion >= WATCHED ? ['atom_inspectors', 'atom_mole', 'atom_leak'] : ['atom_leak', 'atom_mole'];
}

function laboratoryCard(state: ConquestState, luck: number): WorldCard | null {
  if (!holdsPresidency(state)) return null;
  const id = laboratoryCards(state, luck).find((card) => rested(state, card, LAB_REST));
  return id ? { id, cell: id === 'atom_summit' ? state.world!.hero.cell : LAB_CELL } : null;
}

/** What the bomb puts on the table this turn, the most urgent first. */
export function dealAtomCards(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const cards = [
    sirenCard(rolled),
    aftermathCard(rolled),
    worldCard(rolled),
    sickCard(rolled),
    brinkCard(rolled),
    laboratoryCard(rolled, rng()),
  ];
  return cards.reduce((next, card) => (card ? dealWorldCard(next, card) : next), rolled);
}
