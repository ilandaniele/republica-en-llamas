import { CAPITAL, CONQUEST_PARTY_COLORS } from '@republica/game-engine';
import type { ConquestPartyId, ConquestState } from '@republica/game-engine';
import mapData from '../../assets/argentina-conquest-map.json';

export interface MapProvince {
  id: string;
  d: string;
  bbox: [number, number, number, number];
  cx: number;
  cy: number;
}

export const CONQUEST_MAP = mapData as { width: number; height: number; provinces: MapProvince[] };
export const MAP_PROVINCES = new Map(CONQUEST_MAP.provinces.map((province) => [province.id, province]));

export const UCR_PATTERN_ID = 'conquest-ucr-stripes';
/** UCR is drawn with red-and-white stripes in every map view. */
const STRIPED_PARTY = 'ucr';

type PartyColors = Pick<ConquestState, 'playerParty' | 'customParties'>;

export function partyColor(party: ConquestPartyId, game: PartyColors): string {
  if (party === 'player') return game.playerParty?.color ?? '#e2e8f0';
  return game.customParties?.[party]?.color ?? CONQUEST_PARTY_COLORS[party];
}

/** UCR keeps its red-and-white identity as stripes so it never reads as the Left's red. */
export function isStriped(party: ConquestPartyId, game: PartyColors): boolean {
  return party === STRIPED_PARTY && !game.customParties?.[party];
}

export function partyFill(party: ConquestPartyId, game: PartyColors): string {
  return isStriped(party, game) ? `url(#${UCR_PATTERN_ID})` : partyColor(party, game);
}

/** CABA is a few map units wide, so it also gets a larger selectable callout over the river. */
export const CAPITAL_INSET = { cx: 339, cy: 341, r: 11 } as const;

/** Zoomed in past this share of the whole map, CABA itself is big enough to pick. */
const CAPITAL_IN_REACH = 0.3;

export const needsCapitalInset = (k: number) => k > CAPITAL_IN_REACH;

/** The callout for a share `k` of the map in view: it keeps its size on screen and stays by its city. */
export function capitalInset(k: number) {
  const { cx, cy } = MAP_PROVINCES.get(CAPITAL)!;
  return {
    cx: cx + (CAPITAL_INSET.cx - cx) * k,
    cy: cy + (CAPITAL_INSET.cy - cy) * k,
    r: CAPITAL_INSET.r * k,
  };
}

export function anchorOf(id: string, k: number): { cx: number; cy: number } {
  return id === CAPITAL && needsCapitalInset(k) ? capitalInset(k) : MAP_PROVINCES.get(id)!;
}
