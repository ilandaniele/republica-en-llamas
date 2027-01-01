import {
  ABROAD_MOVEMENTS,
  BORDERING_NATIONS,
  FOREIGN_CITIES,
  cityAt,
  leadsResistance,
  nationAt,
  placeAt,
  provinceOf,
  terrainAt,
  walletOf,
} from '@republica/game-engine';
import type { AbroadMovement, ConquestState, OpenStory, WorldCard, WorldError } from '@republica/game-engine';
import { i18n } from '../../../lib/i18n.js';
import { officeName, provinceName } from '../labels.js';
import { sentenceText } from './jail.js';
import type { Translate } from '../labels.js';

/** A country's name in the player's language, from its ISO code. */
export function nationName(id: string, language = i18n.language || 'es'): string {
  return new Intl.DisplayNames([language], { type: 'region' }).of(id.toUpperCase()) ?? id.toUpperCase();
}

export const worldErrorText = (t: Translate, error: WorldError) => t(`conquest.world.error.${error}`);

/** What the player is right now: their office, or their side of the fight. */
export function roleName(t: Translate, game: ConquestState): string {
  if (!leadsResistance(game)) return officeName(t, game.player.office);
  return t(game.world?.outlaw ? 'conquest.world.ui.outlaw' : 'conquest.world.ui.resistance');
}

/** The player's trade and office in a few words, wherever they have to decide something. */
export function standingOf(t: Translate, game: ConquestState): string {
  const { path, office } = game.player;
  const sentence = sentenceText(t, game);
  if (sentence) return sentence;
  const job = t(`conquest.path.${path}`);
  const hasOffice = office !== 'civilian' || leadsResistance(game);
  if (hasOffice && path === 'none') return roleName(t, game);
  return [
    path === 'none' ? job : t('conquest.standing.job', { job }),
    hasOffice ? roleName(t, game) : t('conquest.standing.noOffice'),
  ].join(' · ');
}

export const isMoneyShort = (game: ConquestState) => ['debt', 'broke'].includes(walletOf(game));

/** Where a cell is, as a person would say it: a city, a place with a name, or the open country. */
export const ruinName = (t: Translate, cell: number): string =>
  t('conquest.atom.ruinName', { city: cityAt(cell)!.name });

export function cellName(t: Translate, cell: number): string {
  const place = placeAt(cell);
  if (place) return t(`conquest.world.place.${place.id}`);
  const city = cityAt(cell);
  if (city) return city.name;
  const province = provinceOf(cell);
  const nation = nationAt(cell);
  const foreignCity = FOREIGN_CITIES.find((town) => town.cell === cell);
  if (foreignCity && nation)
    return t('conquest.abroad.where', { city: foreignCity.name, nation: nationName(nation) });
  const terrain = t(`conquest.world.terrain.${terrainAt(cell)}`);
  const land = province ? provinceName(province) : nation && nationName(nation);
  return land ? t('conquest.world.ui.terrainIn', { terrain, province: land }) : terrain;
}

/** What the player is waiting to hear about, without giving its end away. */
export const storyName = (t: Translate, { card }: OpenStory) => t(`conquest.world.card.${card}.story`);

export const movementName = (t: Translate, nation: string, movement: AbroadMovement) =>
  t(`conquest.world.movement.${nation}_${movement}`);

const movementNames = (t: Translate, nation: string | undefined) =>
  nation && BORDERING_NATIONS.includes(nation)
    ? Object.fromEntries(ABROAD_MOVEMENTS.map((movement) => [movement, movementName(t, nation, movement)]))
    : {};

/** What the texts of a card may name. */
export function cardNames(t: Translate, { cell, nation, rival, faith, bill }: WorldCard) {
  return {
    ...movementNames(t, nation),
    place: cellName(t, cell),
    nation: nation ? nationName(nation) : '',
    rival: rival ? nationName(rival) : '',
    faith: faith ? t(`conquest.world.faith.${faith}`) : '',
    bill: bill ? t(`conquest.world.bill.${bill}`) : '',
  };
}
