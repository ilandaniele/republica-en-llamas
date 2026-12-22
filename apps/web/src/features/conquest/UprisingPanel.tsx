import { useTranslation } from 'react-i18next';
import {
  CELLS_TO_RISE,
  CELL_EFFECT,
  EXPOSURE_EFFECT,
  REBEL_LEADER_RENOWN,
  cellsReady,
  civilWarStrongholds,
  exposureRisk,
  rebelBase,
  risingChance,
  risingFighters,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { effectChips, provinceName } from './labels.js';

/** Starts the civil war: the player's cells at any time, or the party's provinces once the country is at war. */
export function CivilWarAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { party, status, office } = game.player;
  const ready = cellsReady(game);
  if (!party || status !== 'active' || office === 'presidente' || !(game.warMode || ready)) return null;
  const base = game.provinces[rebelBase(game)]!;
  const strongholds = civilWarStrongholds(game).length;
  return (
    <ActionButton game={game} action={{ type: 'civil_war' }} tone="war">
      {ready
        ? t('conquest.uprising.declare', { province: provinceName(base.id) })
        : t('conquest.action.civilWar', { count: strongholds })}
      {ready && (
        <small className="conquest-action-effects">
          {t('conquest.uprising.odds', {
            fighters: risingFighters(game),
            troops: base.troops,
            chance: Math.round(risingChance(game) * 100),
          })}
        </small>
      )}
    </ActionButton>
  );
}

/** The secret side of a civilian's career: planting cells, and the risk of being found. */
export function UprisingPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { party, status, office } = game.player;
  const { cells = 0 } = game;
  if (!party || status !== 'active' || (office !== 'civilian' && !cells)) return null;
  const { funds, ...trail } = CELL_EFFECT;
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.uprising.title')}</summary>
      <p className="conquest-muted">
        {t('conquest.uprising.hint', {
          needed: CELLS_TO_RISE,
          province: provinceName(rebelBase(game)),
          rebelRenown: REBEL_LEADER_RENOWN,
        })}
      </p>
      <p className="conquest-muted">
        <strong>{t('conquest.uprising.cells', { cells, needed: CELLS_TO_RISE })}</strong>
        {cells > 0 && (
          <>
            <br />
            <strong>{t('conquest.uprising.risk', { risk: Math.round(exposureRisk(game) * 100) })}</strong>
          </>
        )}
        <br />
        {t('conquest.uprising.riskHint')}
        <br />
        {t('conquest.uprising.exposed', { effects: effectChips(t, EXPOSURE_EFFECT).join(' · ') })}
      </p>
      <ActionButton game={game} action={{ type: 'organize_cell' }} cost={-funds} tone="war">
        {t('conquest.uprising.organize')}
        <small className="conquest-action-effects">{effectChips(t, trail).join(' · ')}</small>
      </ActionButton>
    </details>
  );
}
