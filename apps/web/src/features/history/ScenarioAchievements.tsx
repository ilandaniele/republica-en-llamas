import { useTranslation } from 'react-i18next';
import type { AchievementTier, ScenarioAchievement } from '@republica/game-engine';
import { formatNumber } from '../../lib/locale.js';
import { Icon, type IconName } from '../../components/Icon.js';

const TIER_ICON: Record<AchievementTier, IconName> = { locked: 'lock', played: 'medal', won: 'trophy' };

export function ScenarioAchievements({ achievements }: { achievements: ScenarioAchievement[] }) {
  const { t } = useTranslation();
  const won = achievements.filter((achievement) => achievement.tier === 'won').length;

  return (
    <section className="history-achievements" aria-labelledby="scenario-achievements-title">
      <h2 id="scenario-achievements-title">{t('history.achievements')}</h2>
      <p>{t('history.achievementsWon', { won, total: achievements.length })}</p>
      <ul>
        {achievements.map(({ scenarioId, tier, labelKey, bestScore }) => (
          <li key={scenarioId} className="history-achievement" data-tier={tier}>
            <strong>
              <Icon name={TIER_ICON[tier]} /> {t(labelKey)}
            </strong>
            {t(`history.tier.${tier}`)}
            {bestScore > 0 && `: ${formatNumber(bestScore)}`}
          </li>
        ))}
      </ul>
    </section>
  );
}
