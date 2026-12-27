import { clamp } from '../../utils.js';
import { shiftNation } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import { existsBy } from '../scenarios.js';
import { nationalShare, stepRng, withProvince } from '../support.js';
import type { ConquestState, NationalEffect } from '../types.js';
import { scarPlace } from './acts.js';
import { standingCities } from './atom/state.js';
import { inForce } from './decrees.js';
import { PLACES, adjacentCells, cellDistance, isAbroad, isSea, nearestProvince, terrainAt } from './grid.js';
import { tenseNations } from './nations.js';
import { dealWorldCard, logWorld, placeUnit, unitsOf } from './state.js';
import { hasTech } from './tech.js';
import type { ScarKind } from './types.js';

type Assault = Exclude<ScarKind, 'strike'>;

const HARM: Record<ScarKind, { unrest: number; nation: NationalEffect }> = {
  bomb: { unrest: 10, nation: { approval: -3, unrest: 1 } },
  hostages: { unrest: 6, nation: { approval: -2 } },
  sabotage: { unrest: 5, nation: { dollar: 1, markets: -2 } },
  cyber: { unrest: 2, nation: { markets: -4, dollar: 1 } },
  siege: { unrest: 8, nation: { approval: -2, unrest: 1 } },
  strike: { unrest: 12, nation: { approval: -2, unrest: 2, markets: -4 } },
};

/** Even a calm country has someone willing to plant a bomb. */
const BASE_CHANCE = 0.05;
const CALM_UNREST = 28;
const NEAR = 5;
/** Share of the alarm left when people were already out of harm's way. */
const EVACUATED = 0.5;

/** The Frente Ceniza lives off an angry country; a hostile power needs a quarrel already far along. */
function attackChance(state: ConquestState, hostile: string | undefined): number {
  const anger = nationalShare(state, ({ unrest }) => unrest);
  const inland =
    BASE_CHANCE + clamp((anger - CALM_UNREST) / 160, 0, 0.25) + unitsOf(state, 'rebels').length * 0.02;
  const abroad = hostile ? 0.18 : 0;
  return (inland + abroad) * (inForce(state, 'curfew') ? 0.4 : 1);
}

/** Before this there was no network worth attacking. */
const FIRST_CYBER = 1995;

function chooseAssault(luck: number, isForeign: boolean): ScarKind {
  if (isForeign) return luck < 0.35 ? 'strike' : luck < 0.6 ? 'cyber' : luck < 0.85 ? 'sabotage' : 'bomb';
  return luck < 0.35
    ? 'bomb'
    : luck < 0.55
      ? 'hostages'
      : luck < 0.75
        ? 'sabotage'
        : luck < 0.85
          ? 'cyber'
          : 'siege';
}

/** Sabotage goes for wells, mines and quays; everything else for a city. */
function chooseTarget(state: ConquestState, kind: ScarKind, luck: number): number {
  const spots =
    kind === 'sabotage'
      ? PLACES.filter((place) => ['oil', 'mine', 'port'].includes(place.kind))
      : standingCities(state);
  return spots[Math.floor(luck * spots.length)]!.cell;
}

function besiege(state: ConquestState, cell: number): ConquestState {
  const gates = adjacentCells(cell).filter(
    (gate) => !isSea(gate) && !isAbroad(gate) && terrainAt(gate) !== 'peak',
  );
  return gates
    .slice(0, 2)
    .reduce((next, gate) => placeUnit(next, gate, { type: 'rebels', side: 'rebels', strength: 7 }), state);
}

/** What an attack does the moment it happens, wherever it is. */
export function sufferAttack(
  state: ConquestState,
  kind: ScarKind,
  cell: number,
  nation?: string,
): ConquestState {
  const province = nearestProvince(cell);
  const { unrest, nation: harm } = HARM[kind];
  const alarm = unrest * (inForce(state, 'evacuation') ? EVACUATED : 1);
  const hurt = withProvince(state, province, (p) => ({ unrest: clamp(p.unrest + alarm, 0, 100) }));
  const scarred = scarPlace(shiftNation(hurt, harm), kind, cell, 4);
  const told = logWorld(scarred, 'attack', { province, scar: kind, ...(nation && { nation }) });
  return kind === 'siege' ? besiege(told, cell) : told;
}

const ATTACK_CARD: Record<ScarKind, string> = {
  bomb: 'attack_bomb',
  hostages: 'attack_hostages',
  sabotage: 'attack_sabotage',
  cyber: 'attack_cyber',
  siege: 'attack_siege',
  strike: 'attack_strike',
};
export const attackCard = (kind: Assault | 'strike'): string => ATTACK_CARD[kind];

function isStopped(state: ConquestState, kind: ScarKind, luck: number): boolean {
  if (kind === 'cyber') return hasTech(state, 'digital_state') && luck < 0.5;
  if (kind === 'strike')
    return (inForce(state, 'close_airspace') && luck < 0.7) || (hasTech(state, 'satellites') && luck < 0.4);
  return hasTech(state, 'community_police') && luck < 0.25;
}

/** Someone may strike this turn. The president decides the answer; whoever was close by lives through it. */
export function runAttacks(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const hostile = tenseNations(rolled, 5)[0];
  if (rng() > attackChance(rolled, hostile)) return rolled;
  const isForeign = !!hostile && rng() < 0.6;
  const plan = chooseAssault(rng(), isForeign);
  const kind = plan === 'cyber' && !existsBy(rolled, FIRST_CYBER) ? 'sabotage' : plan;
  const cell = chooseTarget(rolled, kind, rng());
  const nation = isForeign ? hostile : undefined;
  if (isStopped(rolled, kind, rng()))
    return logWorld(rolled, 'attack_foiled', { province: nearestProvince(cell), scar: kind });
  const hit = sufferAttack(rolled, kind, cell, nation);
  if (holdsPresidency(hit))
    return dealWorldCard(hit, { id: ATTACK_CARD[kind], cell, ...(nation && { nation }) });
  const wasClose = cellDistance(hit.world!.hero.cell, cell) <= NEAR;
  return wasClose && kind !== 'cyber' ? dealWorldCard(hit, { id: 'caught_in_attack', cell }) : hit;
}
