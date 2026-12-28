import { useTranslation } from 'react-i18next';
import {
  CELLS_TO_RISE,
  CELL_EFFECT,
  EXPOSURE_EFFECT,
  RISING_CONDITIONS,
  REBEL_LEADER_RENOWN,
  exposureRisk,
  rebelBase,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { RisingEdges } from './RisingEdges.js';
import { EffectChips } from './EffectChips.js';
import { effectChips, effectMarks, provinceName } from './labels.js';

/** The secret side of a civilian's career: planting cells, the risk of being found, and calling it off. */
export function UprisingPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { party, status, office } = game.player;
  const { cells = 0 } = game;
  if (!party || status !== 'active' || (office !== 'civilian' && !cells)) return null;
  const { funds, ...trail } = CELL_EFFECT;
  const risk = Math.round(exposureRisk(game) * 100);
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.uprising.title')}</summary>
      <div className="conquest-uprising">
        <p className="conquest-muted">
          {t('conquest.uprising.hint', {
            needed: CELLS_TO_RISE,
            province: provinceName(rebelBase(game)),
            rebelRenown: REBEL_LEADER_RENOWN,
          })}
        </p>
        <RisingEdges game={game} />
        <p className="conquest-muted">{t('conquest.uprising.edgeHint', RISING_CONDITIONS)}</p>
        <p>
          <strong>{t('conquest.uprising.cells', { cells, needed: CELLS_TO_RISE })}</strong>
          {cells > 0 && (
            <>
              <br />
              <strong>{t('conquest.uprising.risk', { risk })}</strong>
            </>
          )}
        </p>
        <p className="conquest-muted">
          {t('conquest.uprising.riskHint')}{' '}
          {t('conquest.uprising.exposed', { effects: effectChips(t, EXPOSURE_EFFECT).join(' · ') })}
        </p>
        <ActionButton game={game} action={{ type: 'organize_cell' }} cost={-funds} tone="war">
          {t('conquest.uprising.organize')}
          <EffectChips marks={effectMarks(t, trail)} />
        </ActionButton>
        {cells > 0 && (
          <ActionButton game={game} action={{ type: 'disband_cells' }}>
            {t('conquest.uprising.disband')}
            <small className="conquest-action-effects">{t('conquest.uprising.disbandHint')}</small>
          </ActionButton>
        )}
      </div>
    </details>
  );
}
