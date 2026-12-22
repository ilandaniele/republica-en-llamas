import { CONQUEST_PARTY_COLORS, findSeat, nextOffice } from '@republica/game-engine';
import type {
  AiPartyId,
  ConquestMatch,
  ConquestMatchAction,
  ConquestMatchError,
  ConquestRoomView,
  ConquestState,
  EventCard,
  PlayerParty,
  PresidentialDecision,
} from '@republica/game-engine';
import { errorText, officeName, partyName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

export function planActionLabel(t: Translate, action: ConquestMatchAction, game: ConquestState): string {
  switch (action.type) {
    case 'fundraise':
      return t('conquest.action.fundraise');
    case 'hire_security':
      return t('conquest.action.security');
    case 'run_for_office': {
      const target = nextOffice(game.player.office);
      return t('conquest.action.run', { office: target ? officeName(t, target) : '' });
    }
    case 'alliance':
      return t('conquest.online.allyWith', { party: partyName(t, action.party, game) });
    case 'militate':
      return t('conquest.online.militateIn', { province: provinceName(action.province) });
    case 'campaign':
      return t('conquest.online.campaignIn', { province: provinceName(action.province) });
    case 'train_troops':
      return t('conquest.online.trainIn', { province: provinceName(action.province) });
    case 'develop_supplies':
      return t('conquest.action.supplies');
    case 'civil_war':
      return t('conquest.online.civilWar');
    case 'move_troops':
      return t('conquest.online.moveTroops', {
        amount: action.amount,
        from: provinceName(action.from),
        to: provinceName(action.to),
      });
  }
}

/**
 * Server codes: `plan:` and `event:` reuse the solo game's explanations, `presidential:` has its own,
 * the rest are room errors. i18next reads `:` as a namespace, so scoped keys use `_`.
 */
export function roomErrorText(t: Translate, code: string, game: ConquestState | null): string {
  const [scope, reason] = code.split(':');
  if ((scope === 'plan' || scope === 'event') && reason && game)
    return errorText(t, reason as ConquestMatchError, game);
  const key = reason ? `${scope}_${reason}` : code;
  return t(`conquest.online.error.${key}`, { defaultValue: t('conquest.online.error.generic') });
}

/** How an answer to a classic presidential card reads: the option's text or what happens to the bill. */
export function presidentialDecisionLabel(
  t: Translate,
  card: EventCard,
  decision: PresidentialDecision,
): string {
  if ('choice' in decision) return t(card.choices[decision.choice]?.textKey ?? '');
  return t(
    decision.congress === 'vote' ? 'conquest.presidency.sendToCongress' : 'conquest.presidency.withdraw',
  );
}

/** War rooms give each player the army of their home province, so homes must differ. */
export function homesClash(room: ConquestRoomView): boolean {
  return room.warMode && new Set(room.members.map((member) => member.home)).size < room.members.length;
}

export function seatName(room: ConquestRoomView, seat: string): string {
  return room.members.find((member) => member.seat === seat)?.name ?? seat;
}

interface PartyIdentity {
  party: AiPartyId | null;
  founded?: PlayerParty | null | undefined;
}

/** A seat's colour: the party it founded in the lobby, or the established party it plays. */
export function identityColor({ party, founded }: PartyIdentity): string {
  return founded?.color ?? (party ? CONQUEST_PARTY_COLORS[party] : 'transparent');
}

export function identityName(t: Translate, { party, founded }: PartyIdentity): string {
  return founded?.name ?? (party ? t(`conquest.party.${party}`) : '');
}

/** Province id to the colour of the seat whose army holds it, for the war overlay. */
export function armyColors(match: ConquestMatch): Record<string, string> {
  return Object.fromEntries(
    Object.entries(match.war?.holders ?? {}).map(([id, seatId]) => {
      const seat = findSeat(match, seatId)!;
      return [id, identityColor({ party: seat.career.party, founded: seat.founded })];
    }),
  );
}
