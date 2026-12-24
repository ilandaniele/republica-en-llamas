import { useTranslation } from 'react-i18next';
import { HISTORICAL_SCENARIOS, characterOf } from '@republica/game-engine';
import type { ConquestLeaderboardEntry, StoryLeaderboardEntry } from '../../hooks/useConquestLeaderboard.js';

interface ConquestDetailProps {
  entry: ConquestLeaderboardEntry & Partial<Pick<StoryLeaderboardEntry, 'character'>>;
}

/** Who they were, how far they got and where the game began. */
export function ConquestDetail({ entry }: ConquestDetailProps) {
  const { t } = useTranslation();
  const { character, scenario_id, war_mode, best_office, turns } = entry;
  const hero =
    character && (characterOf(character)?.president?.name ?? t(`conquest.character.name.${character}`));
  const origin = [
    hero && t('leaderboard.story.began', { name: hero }),
    scenario_id && t(HISTORICAL_SCENARIOS[scenario_id].labelKey),
    war_mode && t('leaderboard.conquest.war'),
  ].filter(Boolean);
  return (
    <div>
      <div>{t('leaderboard.conquest.detail', { office: t(`conquest.office.${best_office}`), turns })}</div>
      {origin.length > 0 && <div>{origin.join(' · ')}</div>}
    </div>
  );
}
