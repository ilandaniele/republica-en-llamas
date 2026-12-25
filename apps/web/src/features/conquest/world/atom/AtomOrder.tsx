import { useTranslation } from 'react-i18next';
import { ATOM_COST, atomError } from '@republica/game-engine';
import type { AtomMove, ConquestState, WorldError } from '@republica/game-engine';
import { OrderButton } from '../OrderButton.js';

/** The step has no place in how things stand, whatever the player does. */
const SENSELESS: ReadonlySet<WorldError> = new Set([
  'not_president',
  'no_treaty',
  'has_treaty',
  'in_force',
  'no_programme',
  'calm_world',
]);

/** Being short of money must not hide that a step makes no sense. */
function makesSense(game: ConquestState, move: AtomMove): boolean {
  const error = atomError({ ...game, player: { ...game.player, funds: Infinity } }, move);
  return !error || !SENSELESS.has(error);
}

/** One step of the nuclear age, with its price and what it brings; nothing when it does not apply. */
export function AtomOrder({ game, move }: { game: ConquestState; move: AtomMove }) {
  const { t } = useTranslation();
  if (!makesSense(game, move)) return null;
  return (
    <li>
      <OrderButton game={game} action={{ type: 'atom', move }} cost={ATOM_COST[move]}>
        <strong>{t(`conquest.world.atom.${move}`)}</strong>
        <small>{t(`conquest.world.atomHint.${move}`)}</small>
      </OrderButton>
    </li>
  );
}
