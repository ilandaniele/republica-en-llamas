import { useTranslation } from 'react-i18next';
import { WARNED_AT, isBanned, isBorderClosed, lifeIn, rankIn } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Gauge } from '../map/Gauge.js';
import { movementName } from '../worldLabels.js';
import './abroad.css';

const FULL = 100;

/** Why the border is shut, for an enemy or for somebody thrown out. */
export function ClosedBorder({ game, nation }: { game: ConquestState; nation: string }) {
  const { t } = useTranslation();
  if (!isBorderClosed(game, nation)) return null;
  const count = lifeIn(game, nation).bannedUntil! - game.turn;
  return (
    <p className="abroad-warning">
      {isBanned(game, nation) ? t('conquest.abroad.banned', { count }) : t('conquest.abroad.war')}
    </p>
  );
}

/** Who the player is in a neighbouring country and how close they are to being thrown out. */
export function LifeFacts({ game, nation }: { game: ConquestState; nation: string }) {
  const { t } = useTranslation();
  const { fame, militancy, attention, movement, isResident } = lifeIn(game, nation);
  const papers = t(`conquest.abroad.${isResident ? 'resident' : 'noResidency'}`);
  return (
    <div className="abroad-life">
      <p>
        <strong>{t(`conquest.world.abroadRank.${rankIn(game, nation)}`)}</strong>
        {movement && `, ${movementName(t, nation, movement)}`}. {papers}.
      </p>
      <Gauge label={t('conquest.abroad.fame')} value={fame} max={FULL} />
      {movement && <Gauge label={t('conquest.abroad.militancy')} value={militancy} max={FULL} />}
      <Gauge label={t('conquest.abroad.attention')} value={attention} max={FULL} />
      {attention >= WARNED_AT && <p className="abroad-warning">{t('conquest.abroad.danger')}</p>}
    </div>
  );
}
