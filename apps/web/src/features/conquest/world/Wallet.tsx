import { useTranslation } from 'react-i18next';
import { costOfLiving, debtOf, walletOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { isMoneyShort } from './worldLabels.js';
import './wallet.css';

/** In a word, whether the money in hand is enough. */
export function WalletWord({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const level = walletOf(game);
  return (
    <small className="wallet-word" data-level={level}>
      {t(`conquest.world.money.level.${level}`, { debt: debtOf(game) })}
    </small>
  );
}

/** What is coming when the money does not reach the end of the turn. */
export function WalletWarning({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const level = walletOf(game);
  if (!isMoneyShort(game) || game.isOver) return null;
  return (
    <p className="world-hud-warning" role="status">
      {t(`conquest.world.money.warning.${level}`, { cost: costOfLiving(game), debt: debtOf(game) })}
    </p>
  );
}
