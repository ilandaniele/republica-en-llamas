import { byText } from '../../../utils.js';
import { shiftNation } from '../../economy.js';
import { holdsPresidency } from '../../presidency.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { NATIONS, changeTies, tiesWith, warmTo } from '../nations.js';
import { PLACES, nearestProvince } from '../grid.js';
import { addScene, logWorld } from '../state.js';
import { hasTech } from '../tech.js';
import { READY, atomOf, shiftAtom, updateAtom } from './state.js';
import { pollute } from './strike.js';

/** The laboratory in the desert where the programme hides. */
export const LAB_CELL = PLACES.find(({ id }) => id === 'neuquen_base')!.cell;

/** Without a warhead design the work stops halfway. */
export const DESIGN_GATE = 50;
export const MIN_RESERVES = 8;
const PACE = 4;
const UPKEEP = { reserves: -1.5, deficit: 0.4, dollar: 0.3 } as const;
/** Breaking a promise in secret leaves more loose ends than working in the open. */
const LEAKS = { promised: 6, free: 3 } as const;
const RAID_FROM = 90;
const RAID_CHANCE = 0.2;
const RAID_LOSS = 35;
export const TEST_CHANCE = 0.7;
const GREAT_POWER = 6;
const LEADERS = 3;
const SANCTIONS_RUNG = 3;
/** What a turn under another government undoes. */
const NEGLECT = 10;

export type Hold = 'no_design' | 'no_reserves' | 'no_president' | 'ready';

/** Why the programme is not moving, if it is not. */
export function programmeHold(state: ConquestState): Hold | null {
  const { progress } = atomOf(state);
  if (progress === null) return null;
  if (!holdsPresidency(state)) return 'no_president';
  if (progress >= READY) return 'ready';
  if (progress >= DESIGN_GATE && !hasTech(state, 'warhead_design')) return 'no_design';
  const reserves = state.presidency?.game.economic.foreignReserves ?? 0;
  return reserves < MIN_RESERVES ? 'no_reserves' : null;
}

export const programmePace = (state: ConquestState): number =>
  PACE + (hasTech(state, 'nuclear_power') ? 1 : 0) + (hasTech(state, 'artificial_intelligence') ? 1 : 0);

const greatPowers = NATIONS.filter(({ power }) => power >= GREAT_POWER);

/** How the powerful countries take what Argentina does with the bomb. */
export const worldFeels = (state: ConquestState, warmth: number): ConquestState =>
  greatPowers.reduce((next, { id }) => warmTo(next, id, warmth), state);

/** The world finds out: sanctions from the strongest and a cold shoulder from the rest. */
export function outrage(state: ConquestState, warmth: number): ConquestState {
  const leaders = [...greatPowers].sort((a, b) => b.power - a.power).slice(0, LEADERS);
  const punished = leaders.reduce(
    (next, { id }) =>
      changeTies(next, id, ({ tension }) => ({ tension: Math.max(tension, SANCTIONS_RUNG), treaties: [] })),
    worldFeels(state, warmth),
  );
  return shiftNation(punished, { dollar: 4, markets: -8 });
}

function expose(state: ConquestState): ConquestState {
  const { treaty } = atomOf(state);
  const caught = updateAtom(state, { treaty: false, isExposed: true });
  return logWorld(outrage(caught, treaty ? -20 : -8), 'atom_exposed');
}

const enemyOf = (state: ConquestState): string | null =>
  greatPowers
    .filter(({ id }) => !atomOf(state).lost.includes(id))
    .map(({ id }) => ({ id, relation: tiesWith(state, id).relation }))
    .sort((a, b) => a.relation - b.relation || byText(a.id, b.id))[0]?.id ?? null;

/** Someone would rather bomb the laboratory than wait; once the bomb works it is too late for that. */
function suffersRaid(state: ConquestState, luck: number): ConquestState {
  const nation = enemyOf(state);
  const { suspicion, tested } = atomOf(state);
  if (tested || suspicion < RAID_FROM || luck > RAID_CHANCE || !nation) return state;
  const hit = pollute(shiftAtom(state, { progress: -RAID_LOSS, alarm: 6 }), nearestProvince(LAB_CELL), 20);
  return logWorld(addScene(hit, { kind: 'blast', from: LAB_CELL, at: LAB_CELL }), 'atom_raided', { nation });
}

/** Another government lets the machines rust, and scraps them once there is little left. */
function neglect(state: ConquestState, progress: number): ConquestState {
  if (progress > NEGLECT) return shiftAtom(state, { progress: -NEGLECT });
  return logWorld(updateAtom(state, { progress: null, warheads: 0, tested: false }), 'atom_dismantled');
}

/** A turn of centrifuges, bills and secrets. */
export function runProgramme(state: ConquestState): ConquestState {
  const { progress, treaty } = atomOf(state);
  if (progress === null) return shiftAtom(state, { suspicion: -2 });
  const hold = programmeHold(state);
  if (hold === 'no_president') return neglect(state, progress);
  const [rng, rolled] = stepRng(state);
  const worked = hold ? rolled : shiftNation(shiftAtom(rolled, { progress: programmePace(state) }), UPKEEP);
  const leaked = shiftAtom(worked, { suspicion: treaty ? LEAKS.promised : LEAKS.free });
  const { suspicion, isExposed, tested } = atomOf(leaked);
  const isNews = suspicion >= READY && !isExposed && !tested;
  return suffersRaid(isNews ? expose(leaked) : leaked, rng());
}

/** The desert lights up, or only the laboratory does. */
export function testBomb(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const province = nearestProvince(LAB_CELL);
  if (rng() > TEST_CHANCE) {
    const failed = pollute(shiftAtom(rolled, { progress: -30, suspicion: 30, alarm: 5 }), province, 45);
    return logWorld(shiftNation(failed, { approval: -4 }), 'atom_fizzled', { province });
  }
  const armed = updateAtom(shiftAtom(rolled, { alarm: 18, suspicion: 100 }), {
    tested: true,
    warheads: 1,
    treaty: false,
  });
  const lit = addScene(pollute(armed, province, 20), { kind: 'nuke', from: LAB_CELL, at: LAB_CELL });
  return logWorld(shiftNation(outrage(lit, -22), { approval: 4 }), 'atom_tested', { province });
}

/** The country gives up the bomb in front of everyone. */
export function dismantle(state: ConquestState): ConquestState {
  const { warheads } = atomOf(state);
  const clean = updateAtom(shiftAtom(state, { alarm: warheads ? -15 : -6, suspicion: -60 }), {
    progress: null,
    warheads: 0,
    tested: false,
    treaty: true,
  });
  return logWorld(shiftNation(worldFeels(clean, 14), { approval: -2, markets: 6 }), 'atom_dismantled');
}
