import type { useTranslation } from 'react-i18next';
import { conquestProvinceName } from '@republica/game-engine';
import type {
  ConquestEventChoice,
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
