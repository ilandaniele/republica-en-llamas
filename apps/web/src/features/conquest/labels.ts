import {
  PATH_COMMAND_RANK,
  REBEL_LEADER_RENOWN,
  RENOWN_REQUIRED,
  neighbourCountry,
  nextOffice,
} from '@republica/game-engine';
import type { ConquestMatchError, ConquestOffice, ConquestState } from '@republica/game-engine';
import { provinceName } from '../../components/country-map/labels.js';
import type { Translate } from '../../components/country-map/labels.js';

export {
  effectChips,
  effectMarks,
  nationChips,
  nationMarks,
  partyName,
  plainMarks,
  provinceName,
  signed,
} from '../../components/country-map/labels.js';
export type { EffectMark, PartyNames, Translate } from '../../components/country-map/labels.js';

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

/** The turn being played, out of how many when the game has a last one. */
export const turnText = (t: Translate, { turn, turnLimit }: ConquestState) =>
  turnLimit === undefined
    ? t('conquest.hud.turnOnly', { turn })
    : t('conquest.hud.turn', { turn, limit: turnLimit });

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
