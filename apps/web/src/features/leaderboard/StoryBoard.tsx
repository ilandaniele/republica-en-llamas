import { useTranslation } from 'react-i18next';
import type { CharacterGroup } from '@republica/game-engine';
import { STORY_GROUPS, useStoryLeaderboard } from '../../hooks/useConquestLeaderboard.js';
import { Board } from './Board.js';
import { ConquestDetail } from './ConquestDetail.js';
import { FilterButtons } from './FilterButtons.js';

interface StoryBoardProps {
  group: CharacterGroup;
  onGroup: (group: CharacterGroup) => void;
}

/** The endless Conquista. Whoever starts in office scores from the first turn, so each cast has its table. */
export function StoryBoard({ group, onGroup }: StoryBoardProps) {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useStoryLeaderboard(group);
  return (
    <>
      <FilterButtons
        label={t('leaderboard.conquest.start')}
        options={STORY_GROUPS.map((id) => ({ id, label: t(`conquest.character.group.${id}`) }))}
        value={group}
        onChange={onGroup}
      />
      <Board
        entries={data}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        emptyText={t('leaderboard.story.empty')}
        renderSubtitle={(entry) => <ConquestDetail entry={entry} />}
      />
    </>
  );
}
