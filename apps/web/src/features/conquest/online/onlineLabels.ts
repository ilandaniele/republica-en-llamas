import {
  CONQUEST_PARTY_COLORS,
  CONQUEST_SCENARIOS,
  HISTORICAL_SCENARIOS,
  SCENARIO_CALENDARS,
  findSeat,
} from '@republica/game-engine';
import type {
  AiPartyId,
  ConquestMatch,
  ConquestMatchError,
  ConquestRoomMember,
  ConquestRoomView,
  ConquestState,
  EventCard,
  PlayerParty,
  PresidentialDecision,
  ScenarioId,
} from '@republica/game-engine';
import { errorText } from '../labels.js';
import type { Translate } from '../labels.js';

const RULE_SCOPES = ['plan', 'event', 'vote'];

/**
 * Server codes: `plan:`, `event:` and `vote:` reuse the solo game's explanations, `presidential:` has its own,
 * the rest are room errors. i18next reads `:` as a namespace, so scoped keys use `_`.
 */
export function roomErrorText(t: Translate, code: string, game: ConquestState | null): string {
  const [scope, reason] = code.split(':');
  if (RULE_SCOPES.includes(scope!) && reason && game) return errorText(t, reason as ConquestMatchError, game);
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

/** Where a room starts: a year and its era, or the free career of today. */
export function eraLabel(t: Translate, scenarioId: ScenarioId | null): string {
  if (!scenarioId) return t('conquest.setup.free');
  return t('conquest.setup.scenarioOption', {
    year: SCENARIO_CALENDARS[scenarioId].startYear,
    label: t(HISTORICAL_SCENARIOS[scenarioId].labelKey),
  });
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

/** A lobby member's party as the picked era draws it: the 1982 president leads the junta. */
export function lobbyIdentity({ scenarioId }: ConquestRoomView, member: ConquestRoomMember): PartyIdentity {
  const { party, founded } = member;
  const era = scenarioId && party ? CONQUEST_SCENARIOS[scenarioId].customParties?.[party] : null;
  return { party, founded: founded ?? era };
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
