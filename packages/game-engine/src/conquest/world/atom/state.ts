import { clamp } from '../../../utils.js';
import { CAPITAL } from '../../constants.js';
import { shiftNation } from '../../economy.js';
import type { ConquestState } from '../../types.js';
import { CITIES, capitalCell } from '../grid.js';
import { updateWorld } from '../state.js';
import type { Atom } from '../types.js';

export const LETHAL_DOSE = 100;
export const READY = 100;

export const PEACE_OF_MIND: Atom = {
  alarm: 12,
  treaty: true,
  progress: null,
  suspicion: 0,
  tested: false,
  warheads: 0,
  used: 0,
  newcomers: [],
  standoff: null,
  incoming: null,
  ruins: [],
  lost: [],
  bombs: 0,
  soot: 0,
  dead: 0,
  fallout: {},
  dose: 0,
  refuge: null,
  isBelow: false,
};

export const atomOf = (state: ConquestState): Atom => state.world!.atom ?? PEACE_OF_MIND;

export const updateAtom = (state: ConquestState, update: Partial<Atom>): ConquestState =>
  updateWorld(state, { atom: { ...atomOf(state), ...update } });

/** What an answer or an order moves; all of it goes from 0 to 100. */
export type AtomShift = Partial<Record<'alarm' | 'suspicion' | 'progress' | 'dose', number>>;

export function shiftAtom(state: ConquestState, shift: AtomShift): ConquestState {
  const atom = atomOf(state);
  const moved = (key: 'alarm' | 'suspicion' | 'dose') => clamp(atom[key] + (shift[key] ?? 0), 0, 100);
  const { progress } = atom;
  return updateAtom(state, {
    alarm: moved('alarm'),
    suspicion: moved('suspicion'),
    dose: moved('dose'),
    progress: progress === null ? null : clamp(progress + (shift.progress ?? 0), 0, READY),
  });
}

export const isRuin = (state: ConquestState, cell: number): boolean => atomOf(state).ruins.includes(cell);

export const standingCities = (state: ConquestState) => CITIES.filter(({ cell }) => !isRuin(state, cell));

/** Where the government sits, by order of preference, once the capital is gone. */
const SEATS = ['02', '14', '82', '50', '90', '58', '66'];

/** The province whoever governs has to hold: the capital, until a bomb erases it. */
export const seatProvince = (state: ConquestState): string =>
  (state.world && SEATS.find((id) => !isRuin(state, capitalCell(id)))) || CAPITAL;

export const seatCell = (state: ConquestState): number => capitalCell(seatProvince(state));

/** From how much soot each stage of the winter starts, the worst first. */
const WINTERS = [
  { stage: 3, from: 70 },
  { stage: 2, from: 40 },
  { stage: 1, from: 15 },
] as const;
export type WinterStage = 0 | 1 | 2 | 3;

export const winterOf = ({ soot }: Pick<Atom, 'soot'>): WinterStage =>
  WINTERS.find(({ from }) => soot >= from)?.stage ?? 0;

/** The whole world trembles when a bomb goes off anywhere. */
export const shakeMarkets = (state: ConquestState): ConquestState =>
  shiftNation(state, { dollar: 4, markets: -10, inflation: 2, unrest: 4 });
