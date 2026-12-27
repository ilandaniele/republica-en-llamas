import { useTranslation } from 'react-i18next';
import { isRunawayEconomy } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ElectionLine } from '../ConquestHud.js';
import { GovernmentLine } from '../politics/GovernmentLine.js';
import { useWorldStore } from './worldStore.js';

/** Who governs and when the country votes; the figures are one tap away, in the government's drawer. */
export function CountrySummary({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  return (
    <section className="conquest-panel" aria-label={t('conquest.world.ui.country')}>
      <GovernmentLine game={game} hasProgram={false} />
      <ElectionLine game={game} />
      {isRunawayEconomy(game) && (
        <p className="conquest-hud-warning" role="status">
          {t('conquest.economy.runaway')}
        </p>
      )}
      <button
        type="button"
        className="conquest-button"
        aria-haspopup="dialog"
        onClick={() => open('government')}
      >
        {t('conquest.country.open')}
      </button>
    </section>
  );
}
