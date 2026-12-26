import { useTranslation } from 'react-i18next';
import { DIPLOMACY_COST, WAR_RUNG, diplomacyError, isAtWarWith } from '@republica/game-engine';
import type { ConquestState, Diplomacy, WorldError } from '@republica/game-engine';
import { OrderButton } from '../OrderButton.js';
import { ConfirmOrder } from '../ConfirmOrder.js';

/** From making peace to making war. */
const MOVES: readonly Diplomacy[] = [
  'peace',
  'calm_down',
  'visit',
  'aid',
  'free_trade',
  'defense_pact',
  'loan',
  'escalate',
  'strike',
];
const HARSH: ReadonlySet<Diplomacy> = new Set(['escalate', 'strike']);
/** The move has no place in how things stand, whatever the player does. */
const SENSELESS: ReadonlySet<WorldError> = new Set(['at_war', 'not_at_war', 'wrong_rung', 'has_treaty']);

/** Being short of money must not hide that a move makes no sense. */
function makesSense(game: ConquestState, nation: string, move: Diplomacy): boolean {
  const solvent = { ...game, player: { ...game.player, funds: Infinity } };
  const error = diplomacyError(solvent, nation, move);
  return !error || !SENSELESS.has(error);
}

export function DiplomacyMoves({
  game,
  nation,
  name,
  tension,
}: {
  game: ConquestState;
  nation: string;
  name: string;
  tension: number;
}) {
  const { t } = useTranslation();
  const isOnTheBrink = tension === WAR_RUNG - 1 && !isAtWarWith(game, nation);
  return (
    <ul className="nations-moves">
      {MOVES.filter((move) => makesSense(game, nation, move)).map((move) => {
        const action = { type: 'diplomacy', nation, move } as const;
        const isHarsh = HARSH.has(move);
        const content = (
          <>
            <strong>{t(`conquest.world.diplomacy.${move}`)}</strong>
            <small>{t(`conquest.world.diplomacyHint.${move}`)}</small>
          </>
        );
        return (
          <li key={move}>
            {isHarsh && isOnTheBrink ? (
              <ConfirmOrder
                game={game}
                action={action}
                question={t('conquest.world.nations.warQuestion', { nation: name })}
                confirm={t('conquest.world.nations.warConfirm')}
                cancel={t('conquest.world.nations.warCancel')}
              >
                {content}
              </ConfirmOrder>
            ) : (
              <OrderButton
                game={game}
                action={action}
                cost={DIPLOMACY_COST[move]}
                tone={isHarsh ? 'war' : 'default'}
              >
                {content}
              </OrderButton>
            )}
          </li>
        );
      })}
    </ul>
  );
}
