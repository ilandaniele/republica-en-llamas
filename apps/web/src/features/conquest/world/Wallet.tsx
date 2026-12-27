import { useTranslation } from 'react-i18next';
import { costOfLiving, debtOf, walletOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import './wallet.css';

const isWorrying = (game: ConquestState) => ['debt', 'broke'].includes(walletOf(game));

/** How much money the player has, and in a word whether it is enough. */
export function WalletReading({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const level = walletOf(game);
  return (
    <div className="wallet-reading" data-level={level} data-alert={isWorrying(game) || undefined}>
      <dt>{t('conquest.world.money.title')}</dt>
      <dd>
        {game.player.funds}
        <span>{t(`conquest.world.money.level.${level}`, { debt: debtOf(game) })}</span>
      </dd>
    </div>
  );
}

/** What is coming when the money does not reach the end of the turn. */
export function WalletWarning({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const level = walletOf(game);
  if (!isWorrying(game) || game.isOver) return null;
  return (
    <p className="world-hud-warning" role="status">
      {t(`conquest.world.money.warning.${level}`, { cost: costOfLiving(game), debt: debtOf(game) })}
    </p>
  );
}
