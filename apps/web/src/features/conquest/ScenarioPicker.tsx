import { useTranslation } from 'react-i18next';
import { CONQUEST_SCENARIOS, HISTORICAL_SCENARIOS, SCENARIO_CALENDARS } from '@republica/game-engine';
import type { ScenarioId } from '@republica/game-engine';
import { SCENARIOS_BY_YEAR } from './scenarioOrder.js';

const FREE = 'free';

interface ScenarioPickerProps {
  scenarioId: ScenarioId | null;
  isLocked: (id: ScenarioId) => boolean;
  onScenario: (id: ScenarioId | null) => void;
  /** Playing its president: a scenario is a must, and the hint says whose shoes they are. */
  asPresident?: boolean;
  disabled?: boolean;
}

/** Free career or a classic-mode scenario. */
export function ScenarioPicker({
  scenarioId,
  isLocked,
  onScenario,
  asPresident = false,
  disabled = false,
}: ScenarioPickerProps) {
  const { t } = useTranslation();
  const hint = scenarioId
    ? isLocked(scenarioId)
      ? t('conquest.setup.lockedHint')
      : t(HISTORICAL_SCENARIOS[scenarioId].descriptionKey)
    : t('conquest.setup.freeHint');

  return (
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
        {!asPresident && <option value={FREE}>{t('conquest.setup.free')}</option>}
        {SCENARIOS_BY_YEAR.map((id) => {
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
        {scenarioId &&
          asPresident &&
          ` ${t('conquest.mode.governAs', { name: CONQUEST_SCENARIOS[scenarioId].president.name })}`}
      </p>
    </div>
  );
}
