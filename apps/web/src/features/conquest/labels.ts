import type { useTranslation } from 'react-i18next';
import { RENOWN_REQUIRED, conquestProvinceName, nextOffice } from '@republica/game-engine';
import type {
  ConquestEventChoice,
  ConquestMatchError,
  ConquestOffice,
  ConquestPartyId,
  ConquestState,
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
  return t(`conquest.error.${error}`, { renown: target ? RENOWN_REQUIRED[target] : 0 });
}

/** The text of answer A or B on the pending event card. */
export function eventChoiceLabel(t: Translate, game: ConquestState, choice: 0 | 1) {
  const pending = game.pendingEvent!;
  return t(`conquest.card.${pending.cardId}.${choice === 0 ? 'a' : 'b'}`, {
    province: provinceName(pending.province),
  });
}

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

export function effectChips(t: Translate, choice: ConquestEventChoice): string[] {
  return (Object.entries(choice) as [keyof ConquestEventChoice, number][])
    .filter(([, value]) => value)
    .map(([key, value]) => t(`conquest.effect.${key}`, { value: signed(value) }));
}
