import {
  RUNGS,
  WAR_RUNG,
  applyWorldAction,
  diplomacyError,
  isAtWarWith,
  tiesWith,
} from '@republica/game-engine';
import type { ConquestState, Diplomacy, Treaty, WorldError } from '@republica/game-engine';
import type { IconName } from '../../../../components/Icon.js';
import { signed } from '../../labels.js';
import type { EffectMark, Translate } from '../../labels.js';

export type MoveTone = 'friendly' | 'deals' | 'hostile';

/** What can be done with a country: today's gestures, kind or harsh, and the deals that go to a vote. */
const GROUPS: readonly { tone: MoveTone; moves: readonly Diplomacy[] }[] = [
  { tone: 'friendly', moves: ['peace', 'calm_down', 'visit', 'aid'] },
  { tone: 'hostile', moves: ['escalate', 'strike'] },
  { tone: 'deals', moves: ['free_trade', 'defense_pact', 'loan'] },
];

export const TREATY_ICONS: Record<Treaty, IconName> = {
  trade: 'crate',
  defense: 'shield',
  loan: 'banknote',
  base: 'fort',
};

export const MOVE_ICONS: Record<Diplomacy, IconName> = {
  peace: 'handshake',
  calm_down: 'phone',
  visit: 'plane',
  aid: 'medkit',
  free_trade: TREATY_ICONS.trade,
  defense_pact: TREATY_ICONS.defense,
  loan: TREATY_ICONS.loan,
  escalate: 'megaphone',
  strike: 'missile',
};

/** The move has no place in how things stand, whatever the player does. */
const SENSELESS: ReadonlySet<WorldError> = new Set(['at_war', 'not_at_war', 'wrong_rung', 'has_treaty']);

/** Being short of money or actions must not hide that a move makes no sense, nor what it would do. */
const withMeans = (game: ConquestState): ConquestState => ({
  ...game,
  actionPoints: Infinity,
  player: { ...game.player, funds: Infinity },
});

/** The moves that fit how things stand with a country and the treaties already signed, group by group. */
export function sensibleMoves(game: ConquestState, nation: string) {
  const able = withMeans(game);
  const makesSense = (move: Diplomacy) => {
    const error = diplomacyError(able, nation, move);
    return !error || !SENSELESS.has(error);
  };
  return GROUPS.map(({ tone, moves }) => ({
    tone,
    moves: moves.filter(makesSense),
    signed: tone === 'deals' ? tiesWith(game, nation).treaties : [],
  })).filter(({ moves, signed }) => moves.length + signed.length > 0);
}

/** What a move does to the relation and the quarrel, read from the rules; a treaty waits for its vote. */
export function moveMarks(
  t: Translate,
  game: ConquestState,
  nation: string,
  move: Diplomacy,
  tone: MoveTone,
): EffectMark[] {
  if (tone === 'deals') return [{ text: t('conquest.world.move.congress'), tone: 'plain' }];
  const before = tiesWith(game, nation);
  const after = tiesWith(applyWorldAction(withMeans(game), { type: 'diplomacy', nation, move }), nation);
  const warmth = after.relation - before.relation;
  const rungs = after.tension - before.tension;
  const mark = (text: string, isGood: boolean): EffectMark => ({ text, tone: isGood ? 'good' : 'bad' });
  const rung = t(`conquest.world.rung.${RUNGS[after.tension]}`);
  return [
    ...(warmth ? [mark(t('conquest.world.move.relation', { value: signed(warmth) }), warmth > 0)] : []),
    ...(rungs ? [mark(t('conquest.world.move.tension', { rung }), rungs < 0)] : []),
  ];
}

export const isOnTheBrink = (game: ConquestState, nation: string): boolean =>
  tiesWith(game, nation).tension === WAR_RUNG - 1 && !isAtWarWith(game, nation);
