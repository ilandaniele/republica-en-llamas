import { useTranslation } from 'react-i18next';
import type { ConquestStart } from '@republica/game-engine';

const STARTS: readonly ConquestStart[] = ['civilian', 'voter', 'president'];

interface StartModePickerProps {
  value: ConquestStart;
  /** No historical scenario is unlocked, so there is no president to play. */
  presidentLocked: boolean;
  onChange: (start: ConquestStart) => void;
}

/** The ways into the game: a career from nothing, an ordinary citizen's life or a historical president. */
export function StartModePicker({ value, presidentLocked, onChange }: StartModePickerProps) {
  const { t } = useTranslation();
  return (
    <fieldset className="conquest-start-as">
      <legend>{t('conquest.mode.title')}</legend>
      {STARTS.map((start) => {
        const locked = start === 'president' && presidentLocked;
        const id = `conquest-start-${start}`;
        return (
          <div key={start} className="conquest-toggle" data-locked={locked}>
            <input
              id={id}
              type="radio"
              name="conquest-start-as"
              value={start}
              checked={value === start}
              disabled={locked}
              aria-describedby={`${id}-hint`}
              onChange={() => onChange(start)}
            />
            <div>
              <label htmlFor={id}>{t(`conquest.mode.${start}`)}</label>
              <p id={`${id}-hint`} className="conquest-muted">
                {t(`conquest.mode.${start}Hint`)}
                {locked && ` ${t('conquest.mode.presidentLocked')}`}
              </p>
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
