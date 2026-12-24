import { useTranslation } from 'react-i18next';

const MODES = [
  { isWorld: true, label: 'conquest.world.ui.mode', hint: 'conquest.world.ui.modeHint' },
  { isWorld: false, label: 'conquest.world.ui.classic', hint: 'conquest.world.ui.classicHint' },
] as const;

/** The living world, or the classic board that counts for the ranking. */
export function GameModePicker({
  isWorld,
  onChange,
}: {
  isWorld: boolean;
  onChange: (isWorld: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <fieldset className="conquest-start-as">
      <legend>{t('conquest.world.ui.modeTitle')}</legend>
      {MODES.map((mode) => {
        const id = `conquest-mode-${mode.isWorld ? 'world' : 'classic'}`;
        return (
          <div key={id} className="conquest-toggle">
            <input
              id={id}
              type="radio"
              name="conquest-mode"
              checked={isWorld === mode.isWorld}
              aria-describedby={`${id}-hint`}
              onChange={() => onChange(mode.isWorld)}
            />
            <div>
              <label htmlFor={id}>{t(mode.label)}</label>
              <p id={`${id}-hint`} className="conquest-muted">
                {t(mode.hint)}
              </p>
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
