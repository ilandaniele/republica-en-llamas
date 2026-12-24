import { cityAt, placeAt, provinceOf, terrainAt } from '@republica/game-engine';
import type { WorldCard, WorldError } from '@republica/game-engine';
import { i18n } from '../../../lib/i18n.js';
import { provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

/** A country's name in the player's language, from its ISO code. */
export function nationName(id: string, language = i18n.language || 'es'): string {
  return new Intl.DisplayNames([language], { type: 'region' }).of(id.toUpperCase()) ?? id.toUpperCase();
}

export const worldErrorText = (t: Translate, error: WorldError) => t(`conquest.world.error.${error}`);

/** Where a cell is, as a person would say it: a city, a place with a name, or the open country. */
export function cellName(t: Translate, cell: number): string {
  const place = placeAt(cell);
  if (place) return t(`conquest.world.place.${place.id}`);
  const city = cityAt(cell);
  if (city) return city.name;
  const province = provinceOf(cell);
  const terrain = t(`conquest.world.terrain.${terrainAt(cell)}`);
  return province ? t('conquest.world.ui.terrainIn', { terrain, province: provinceName(province) }) : terrain;
}

/** What the texts of a card may name. */
export function cardNames(t: Translate, { cell, nation, rival, faith, bill }: WorldCard) {
  return {
    place: cellName(t, cell),
    nation: nation ? nationName(nation) : '',
    rival: rival ? nationName(rival) : '',
    faith: faith ? t(`conquest.world.faith.${faith}`) : '',
    bill: bill ? t(`conquest.world.bill.${bill}`) : '',
  };
}
