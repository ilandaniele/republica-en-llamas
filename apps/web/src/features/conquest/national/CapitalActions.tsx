import { useTranslation } from 'react-i18next';
import { CAPITAL_RANK, capitalMove } from '@republica/game-engine';
import type { CapitalMove, ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { effectChips, nationChips } from '../labels.js';

const MOVES: readonly CapitalMove[] = ['inject', 'withdraw'];

/** A top business owner's lever on the whole economy, sized by their fortune. */
export function CapitalActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { path, rank } = game.player;
  if (!game.economy || path !== 'business' || rank < CAPITAL_RANK) return null;
  return (
    <fieldset className="conquest-path-actions">
      <legend className="conquest-panel-heading">{t('conquest.capital.title')}</legend>
      {MOVES.map((move) => {
        const { funds, renown, nation } = capitalMove(game.player, move);
        const own = { funds, renown, ...(move === 'withdraw' && { rank: -1 }) };
        return (
          <ActionButton key={move} game={game} action={{ type: 'move_capital', move }}>
            {t(`conquest.capital.${move}`)}
            <small className="conquest-action-effects">{effectChips(t, own).join(' · ')}</small>
            <small className="conquest-action-effects">{nationChips(t, nation).join(' · ')}</small>
          </ActionButton>
        );
      })}
    </fieldset>
  );
}
