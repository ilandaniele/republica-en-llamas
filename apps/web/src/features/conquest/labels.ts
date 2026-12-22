import type { useTranslation } from 'react-i18next';
import {
  PATH_COMMAND_RANK,
  REBEL_LEADER_RENOWN,
  RENOWN_REQUIRED,
  conquestProvinceName,
  neighbourCountry,
  nextOffice,
} from '@republica/game-engine';
import type {
  ConquestEventChoice,
  ConquestMatchError,
  ConquestOffice,
  ConquestPartyId,
  ConquestState,
  NationalEffect,
} from '@republica/game-engine';

export type Translate = ReturnType<typeof useTranslation>['t'];

export const provinceName = conquestProvinceName;

export type PartyNames = Pick<ConquestState, 'playerParty' | 'customParties'>;

export function partyName(t: Translate, party: ConquestPartyId | null, game: PartyNames) {
  if (!party) return t('conquest.party.none');
  if (party === 'player') return game.playerParty?.name ?? t('conquest.party.player');
  return game.customParties?.[party]?.name ?? t(`conquest.party.${party}`);
}

export function officeName(t: Translate, office: ConquestOffice) {
  return t(`conquest.office.${office}`);
}

export function errorText(t: Translate, error: ConquestMatchError, game: ConquestState) {
  const target = nextOffice(game.player.office);
  return t(`conquest.error.${error}`, {
    renown: target ? RENOWN_REQUIRED[target] : 0,
    rebelRenown: REBEL_LEADER_RENOWN,
    commandRank: PATH_COMMAND_RANK,
  });
}

/** Names an event card's texts may mention: its province and the country across the border. */
export function cardPlaces(t: Translate, province: string) {
  const country = neighbourCountry(province);
  return { province: provinceName(province), country: country ? t(`conquest.country.${country}`) : '' };
}

/** The text of answer A or B on the pending event card. */
export function eventChoiceLabel(t: Translate, game: ConquestState, choice: 0 | 1) {
  const pending = game.pendingEvent!;
  return t(`conquest.card.${pending.cardId}.${choice === 0 ? 'a' : 'b'}`, cardPlaces(t, pending.province));
}

export const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

function chips(t: Translate, prefix: string, effect: Omit<ConquestEventChoice, 'nation'>): string[] {
  return (Object.entries(effect) as [string, number][])
    .filter(([, value]) => value)
    .map(([key, value]) => t(`${prefix}.${key}`, { value: signed(value) }));
}

/** Effects on the whole country rather than on the player. */
export const nationChips = (t: Translate, effect: NationalEffect) =>
  chips(t, 'conquest.nation.effect', effect);

export function effectChips(t: Translate, { nation, ...own }: ConquestEventChoice): string[] {
  const local = chips(t, 'conquest.effect', own);
  return nation
    ? [...local, t('conquest.effect.nation', { effects: nationChips(t, nation).join(', ') })]
    : local;
}
