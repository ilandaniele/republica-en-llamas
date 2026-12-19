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
export const STRIPED_PARTY: ConquestPartyId = 'ucr';

export function partyColor(party: ConquestPartyId, game: Pick<ConquestState, 'playerParty'>): string {
  if (party === 'player') return game.playerParty?.color ?? '#e2e8f0';
  return CONQUEST_PARTY_COLORS[party];
}

/** Map fill: UCR keeps its red-and-white identity as stripes so it never reads as the Left's red. */
export function partyFill(party: ConquestPartyId, game: Pick<ConquestState, 'playerParty'>): string {
  return party === STRIPED_PARTY ? `url(#${UCR_PATTERN_ID})` : partyColor(party, game);
}

/** CABA is a few map units wide, so it also gets a larger selectable callout over the river. */
export const CAPITAL_INSET = { cx: 352, cy: 300, r: 11 } as const;

export function anchorOf(id: string): { cx: number; cy: number } {
  return id === CAPITAL ? CAPITAL_INSET : MAP_PROVINCES.get(id)!;
}
