import { availableActions, foundedOwnParty, takesSpyCourse, worldActionError } from '@republica/game-engine';
import type { AiPartyId, ConquestOffice, ConquestState } from '@republica/game-engine';
import { officeName, partyName } from '../labels.js';
import type { Translate } from '../labels.js';
import { destinations } from '../world/self/destinations.js';

const MAX_ACTIONS = 80;

/** Ids of what the player can do now, trips included; none while a card waits for an answer. */
export function guideActions(game: ConquestState): string[] {
  const actions = availableActions(game);
  if (!actions.length) return [];
  const trips = destinations(game)
    .filter(({ cell }) => !worldActionError(game, { type: 'walk', to: cell }))
    .map(({ kind }) => `go:${kind}`);
  return [...trips, ...actions].slice(0, MAX_ACTIONS);
}

type Namer = (t: Translate, game: ConquestState, value: string) => string;

const prefixed =
  (action: string, name: Namer): Namer =>
  (t, game, value) =>
    t(`conquest.ai.action.${action}`, { name: name(t, game, value) });

const plain =
  (prefix: string): Namer =>
  (t, _game, value) =>
    t(`${prefix}.${value}`);

const fixed =
  (key: string): Namer =>
  (t) =>
    t(key);

const NAMERS: Record<string, Namer> = {
  work: (t, { player }) => t(`conquest.action.work.${takesSpyCourse(player) ? 'spyCourse' : player.path}`),
  fundraise: (t, { household }) => t(household ? 'conquest.voter.oddJob' : 'conquest.action.fundraise'),
  militate: fixed('conquest.action.militate'),
  campaign: fixed('conquest.action.campaign'),
  run_for_office: (t, _game, office) =>
    t('conquest.action.run', { office: officeName(t, office as ConquestOffice) }),
  call_internal: (t, game) => t(foundedOwnParty(game) ? 'conquest.own.internal' : 'conquest.career.section'),
  hire_security: fixed('conquest.action.security'),
  march: fixed('conquest.voter.march'),
  volunteer: fixed('conquest.voter.volunteer'),
  invest: fixed('conquest.action.invest'),
  spy_on: fixed('conquest.action.spyOn'),
  signature: (t, { player }) => t(`conquest.signature.${player.path}`),
  public_duty: (t, { player }) => t(`conquest.duty.${player.path}`),
  found_party: fixed('conquest.action.found'),
  found_group: fixed('conquest.ai.action.group'),
  end_turn: fixed('conquest.action.endTurn'),
  act: plain('conquest.world.act'),
  measure: plain('conquest.measure'),
  join_party: prefixed('join', (t, game, party) => partyName(t, party as AiPartyId, game)),
  choose_path: prefixed('trade', plain('conquest.path')),
  decree: prefixed('decree', plain('conquest.world.decree')),
  research: prefixed('research', plain('conquest.world.tech')),
  bill: prefixed('bill', plain('conquest.world.bill')),
  go: prefixed('go', plain('conquest.world.placeKind')),
};

/** The name an action has on its button. */
export function actionName(t: Translate, game: ConquestState, id: string): string {
  const [kind = '', value = ''] = id.split(':');
  return NAMERS[kind]?.(t, game, value) ?? '';
}
