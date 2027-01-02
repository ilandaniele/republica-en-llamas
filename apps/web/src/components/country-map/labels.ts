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

/** One thing an order changes, and whether that is good news. */
export interface EffectMark {
  text: string;
  tone: 'good' | 'bad' | 'plain' | 'cost';
  /** Which figure moves, when it is one. */
  key?: string;
}

const WORSE_WHEN_HIGHER: ReadonlySet<string> = new Set([
  'unrest',
  'heat',
  'inflation',
  'dollar',
  'unemployment',
  'deficit',
]);

function marks(t: Translate, prefix: string, effect: Omit<ConquestEventChoice, 'nation'>): EffectMark[] {
  return (Object.entries(effect) as [string, number][])
    .filter(([, value]) => value)
    .map(([key, value]) => ({
      key,
      text: t(`${prefix}.${key}`, { value: signed(value) }),
      tone: value > 0 === WORSE_WHEN_HIGHER.has(key) ? 'bad' : 'good',
    }));
}

const textsOf = (list: readonly EffectMark[]): string[] => list.map(({ text }) => text);

export const plainMarks = (texts: readonly string[]): EffectMark[] =>
  texts.map((text) => ({ text, tone: 'plain' }));

/** Effects on the whole country rather than on the player. */
export const nationMarks = (t: Translate, effect: NationalEffect) =>
  marks(t, 'conquest.nation.effect', effect);

export const nationChips = (t: Translate, effect: NationalEffect) => textsOf(nationMarks(t, effect));

export function effectMarks(t: Translate, { nation, ...own }: ConquestEventChoice): EffectMark[] {
  const local = marks(t, 'conquest.effect', own);
  if (!nation) return local;
  return [...local, ...plainMarks([t('conquest.effect.nationwide')]), ...nationMarks(t, nation)];
}

export function effectChips(t: Translate, { nation, ...own }: ConquestEventChoice): string[] {
  const local = textsOf(marks(t, 'conquest.effect', own));
  return nation
    ? [...local, t('conquest.effect.nation', { effects: nationChips(t, nation).join(', ') })]
    : local;
}
