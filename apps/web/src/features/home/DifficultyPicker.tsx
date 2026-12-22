import { useTranslation } from 'react-i18next';
import type { Difficulty } from '@republica/game-engine';
import { DIFFICULTIES } from '../../lib/difficulties.js';

interface Props {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}

export function DifficultyPicker({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <fieldset className="home-difficulty">
      <legend>{t('difficulty.label')}</legend>
      <div className="home-difficulty-options">
        {DIFFICULTIES.map(({ id }) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
            {t(`difficulty.${id}.name`)}
          </button>
        ))}
      </div>
      <p aria-live="polite">{t(`difficulty.${value}.flavor`)}</p>
    </fieldset>
  );
}
