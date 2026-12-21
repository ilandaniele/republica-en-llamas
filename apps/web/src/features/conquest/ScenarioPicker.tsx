import { useTranslation } from 'react-i18next';
import { CONQUEST_SCENARIOS, HISTORICAL_SCENARIOS, SCENARIO_CALENDARS } from '@republica/game-engine';
import type { ConquestStart, ScenarioId } from '@republica/game-engine';

const FREE = 'free';
const SCENARIOS = (Object.keys(CONQUEST_SCENARIOS) as ScenarioId[]).sort(
  (a, b) => SCENARIO_CALENDARS[a].startYear - SCENARIO_CALENDARS[b].startYear,
);
const STARTS: readonly ConquestStart[] = ['civilian', 'president'];

interface ScenarioPickerProps {
  scenarioId: ScenarioId | null;
  isLocked: (id: ScenarioId) => boolean;
  onScenario: (id: ScenarioId | null) => void;
  /** Online rooms always start as civilians, so they leave the start choice out. */
  startAs?: ConquestStart;
  onStartAs?: (start: ConquestStart) => void;
  disabled?: boolean;
}

/** Free career or a classic-mode scenario, and (solo) whether to start as a civilian or its president. */
export function ScenarioPicker({
  scenarioId,
  startAs,
  isLocked,
  onScenario,
  onStartAs,
  disabled = false,
}: ScenarioPickerProps) {
  const { t } = useTranslation();
  const hint = scenarioId
    ? isLocked(scenarioId)
      ? t('conquest.setup.lockedHint')
      : t(HISTORICAL_SCENARIOS[scenarioId].descriptionKey)
    : t('conquest.setup.freeHint');

  return (
    <>
      <div className="conquest-field">
        <label htmlFor="conquest-scenario">{t('conquest.setup.origin')}</label>
        <select
          id="conquest-scenario"
          value={scenarioId ?? FREE}
          disabled={disabled}
          aria-describedby="conquest-scenario-hint"
          onChange={(event) =>
            onScenario(event.target.value === FREE ? null : (event.target.value as ScenarioId))
          }
        >
          <option value={FREE}>{t('conquest.setup.free')}</option>
          {SCENARIOS.map((id) => {
            const locked = isLocked(id);
            const text = t(locked ? 'conquest.setup.scenarioLocked' : 'conquest.setup.scenarioOption', {
              year: SCENARIO_CALENDARS[id].startYear,
              label: t(HISTORICAL_SCENARIOS[id].labelKey),
            });
            return (
              <option key={id} value={id} disabled={locked}>
                {text}
              </option>
            );
          })}
        </select>
        <p id="conquest-scenario-hint" className="conquest-muted">
          {hint}
        </p>
      </div>
      {scenarioId && onStartAs && (
        <fieldset className="conquest-start-as">
          <legend>{t('conquest.setup.startAs')}</legend>
          {STARTS.map((start) => (
            <div key={start} className="conquest-toggle">
              <input
                id={`conquest-start-${start}`}
                type="radio"
                name="conquest-start-as"
                value={start}
                checked={startAs === start}
                aria-describedby={`conquest-start-${start}-hint`}
                onChange={() => onStartAs(start)}
              />
              <div>
                <label htmlFor={`conquest-start-${start}`}>
                  {start === 'president'
                    ? t('conquest.setup.asPresident', {
                        name: CONQUEST_SCENARIOS[scenarioId].president.name,
                      })
                    : t('conquest.setup.asCivilian')}
                </label>
                <p id={`conquest-start-${start}-hint`} className="conquest-muted">
                  {t(
                    start === 'president'
                      ? 'conquest.setup.asPresidentHint'
                      : 'conquest.setup.asCivilianHint',
                  )}
                </p>
              </div>
            </div>
          ))}
        </fieldset>
      )}
    </>
  );
}
