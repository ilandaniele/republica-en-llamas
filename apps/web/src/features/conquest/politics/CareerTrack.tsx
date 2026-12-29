import { useTranslation } from 'react-i18next';
import { careerStage, needsSection } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';

interface CareerStep {
  id: string;
  icon: IconName;
  isDone: (game: ConquestState) => boolean;
}

const reaches =
  (stage: number) =>
  ({ player }: ConquestState) =>
    careerStage(player) >= stage;

const STEPS: readonly CareerStep[] = [
  { id: 'party', icon: 'flag', isDone: ({ player }) => !!player.party },
  { id: 'section', icon: 'podium', isDone: (game) => !!game.player.party && !needsSection(game) },
  { id: 'concejal', icon: 'scroll', isDone: reaches(1) },
  { id: 'intendente', icon: 'building', isDone: reaches(2) },
  { id: 'gobernador', icon: 'mapPin', isDone: reaches(3) },
  { id: 'top', icon: 'bank', isDone: reaches(4) },
];

/** The road from the first membership card to the top offices, with the step to take now. */
export function CareerTrack({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const current = STEPS.findIndex(({ isDone }) => !isDone(game));
  if (current === -1) return null;
  return (
    <div className="career-track">
      <p>
        <span className="career-count">
          {t('conquest.career.step', { step: current + 1, total: STEPS.length })}
        </span>{' '}
        <strong>{t(`conquest.career.goal.${STEPS[current]!.id}`)}</strong>
      </p>
      <ol aria-hidden="true">
        {STEPS.map(({ id, icon, isDone }, index) => (
          <li key={id} data-state={index === current ? 'now' : isDone(game) ? 'done' : 'later'}>
            <Icon name={index !== current && isDone(game) ? 'check' : icon} />
          </li>
        ))}
      </ol>
    </div>
  );
}
