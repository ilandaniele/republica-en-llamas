import { clamp } from '../../../utils.js';
import { holdsPresidency } from '../../presidency.js';
import type { ConquestState } from '../../types.js';
import { BORDERING_NATIONS, nationAt } from '../grid.js';
import { logWorld, updateWorld } from '../state.js';
import type { AbroadLife, AbroadMovement, AbroadShift } from '../types.js';

export const ABROAD_MOVEMENTS: readonly AbroadMovement[] = ['left', 'centre', 'right'];

/** As far as a foreigner gets: the presidency of another country is for those born there. */
export const ABROAD_RANKS = ['guest', 'militant', 'referent', 'leader', 'councillor'] as const;
export type AbroadRank = (typeof ABROAD_RANKS)[number];

export const REFERENT_AT = 30;
export const LEADER_AT = 70;
export const EXPELLED_AT = 100;
/** With this much attention somebody comes to warn them. */
export const WARNED_AT = 65;

const NEWCOMER: AbroadLife = { fame: 0, militancy: 0, attention: 0 };

/** The neighbouring country the player is in, or null at home. */
export const nationHere = (state: ConquestState): string | null => nationAt(state.world!.hero.cell);
export const isHeroAbroad = (state: ConquestState): boolean => !!state.world && nationHere(state) !== null;

/** What the player is in a neighbouring country; a newcomer until something happens there. */
export const lifeIn = (state: ConquestState, nation: string): AbroadLife =>
  state.world!.abroad?.[nation] ?? NEWCOMER;

/** The countries where the player already is somebody, the one that knows them best first. */
export const livesAbroad = (state: ConquestState): [nation: string, life: AbroadLife][] =>
  Object.entries(state.world!.abroad ?? {}).sort((a, b) => b[1].fame - a[1].fame || a[0].localeCompare(b[0]));

export function rankIn(state: ConquestState, nation: string): AbroadRank {
  const { movement, militancy, hasSeat } = lifeIn(state, nation);
  if (hasSeat) return 'councillor';
  if (!movement) return 'guest';
  if (militancy >= LEADER_AT) return 'leader';
  return militancy >= REFERENT_AT ? 'referent' : 'militant';
}

export const isBanned = (state: ConquestState, nation: string): boolean =>
  (lifeIn(state, nation).bannedUntil ?? 0) > state.turn;
const isAtWarWith = (state: ConquestState, nation: string): boolean =>
  state.world!.wars.some((war) => war.nation === nation);

/** Neither an enemy nor somebody thrown out gets past the border. */
export const isBorderClosed = (state: ConquestState, nation: string): boolean =>
  isBanned(state, nation) || isAtWarWith(state, nation);

export const updateLife = (
  state: ConquestState,
  nation: string,
  change: Partial<AbroadLife>,
): ConquestState =>
  updateWorld(state, {
    abroad: { ...state.world!.abroad, [nation]: { ...lifeIn(state, nation), ...change } },
  });

/** What a shift comes to for this player: only members rise in a movement, and papers draw fewer looks. */
export const felt = (state: ConquestState, nation: string, shift: AbroadShift): AbroadShift => ({
  ...shift,
  militancy: lifeIn(state, nation).movement ? (shift.militancy ?? 0) : 0,
  attention: noticed(state, nation, shift.attention ?? 0),
});

/** Papers in order halve what the authorities notice; nobody bothers a visiting president. */
function noticed(state: ConquestState, nation: string, attention: number): number {
  if (attention <= 0) return attention;
  if (holdsPresidency(state)) return 0;
  return lifeIn(state, nation).isResident ? Math.ceil(attention / 2) : attention;
}

/** What an answer or an act does to the player's name in a country. */
export function shiftAbroad(state: ConquestState, nation: string, shift: AbroadShift): ConquestState {
  const { fame = 0, militancy = 0, attention = 0 } = felt(state, nation, shift);
  const life = lifeIn(state, nation);
  const before = rankIn(state, nation);
  const shifted = updateLife(state, nation, {
    fame: clamp(life.fame + fame, 0, 100),
    militancy: clamp(life.militancy + militancy, 0, 100),
    attention: clamp(life.attention + attention, 0, EXPELLED_AT),
  });
  const after = rankIn(shifted, nation);
  const hasRisen = ABROAD_RANKS.indexOf(after) > ABROAD_RANKS.indexOf(before);
  return hasRisen
    ? logWorld(shifted, after === 'leader' ? 'abroad_leader' : 'abroad_referent', { nation })
    : shifted;
}

export const joinMovement =
  (movement: AbroadMovement) =>
  (state: ConquestState, nation: string): ConquestState =>
    logWorld(updateLife(state, nation, { movement, militancy: 0 }), 'abroad_joined', { nation });

export const becomeResident = (state: ConquestState, nation: string): ConquestState =>
  logWorld(updateLife(state, nation, { isResident: true }), 'abroad_resident', { nation });

export const isAbroadCard = (cardId: string): boolean => cardId.startsWith('abroad_');
export const isNeighbour = (nation: unknown): boolean => BORDERING_NATIONS.includes(nation as string);
