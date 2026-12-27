import { useTranslation } from 'react-i18next';
import { CONQUEST_SCENARIOS, HISTORICAL_SCENARIOS, SCENARIO_CALENDARS } from '@republica/game-engine';
import type { ScenarioId } from '@republica/game-engine';
import { SCENARIOS_BY_YEAR } from './scenarioOrder.js';

const FREE = 'free';
const NEWS = 'news';

interface RealNewsOption {
  isChosen: boolean;
  /** Whether the server has read any news yet. */
  isReady: boolean;
  onChoose: () => void;
}

interface ScenarioPickerProps {
  scenarioId: ScenarioId | null;
  isLocked: (id: ScenarioId) => boolean;
  onScenario: (id: ScenarioId | null) => void;
  /** Playing its president: a scenario is a must, and the hint says whose shoes they are. */
  asPresident?: boolean;
  hasEras?: boolean;
  /** Offers today's world as the real news tell it, next to an invented one. */
  news?: RealNewsOption;
  disabled?: boolean;
}

const freeHint = (news: RealNewsOption | undefined): string => {
  if (!news) return 'conquest.setup.freeHint';
  return news.isChosen ? 'conquest.setup.newsHint' : 'conquest.setup.inventedHint';
};

function NewsOption({ isReady }: Pick<RealNewsOption, 'isReady'>) {
  const { t } = useTranslation();
  return (
    <option value={NEWS} disabled={!isReady}>
      {t(isReady ? 'conquest.setup.news' : 'conquest.setup.newsMissing')}
    </option>
  );
}

/** Today's country or a scenario from another era. */
export function ScenarioPicker({
  scenarioId,
  isLocked,
  onScenario,
  asPresident = false,
  hasEras = true,
  news,
  disabled = false,
}: ScenarioPickerProps) {
  const { t } = useTranslation();
  const hint = scenarioId
    ? isLocked(scenarioId)
      ? t('conquest.setup.lockedHint')
      : t(HISTORICAL_SCENARIOS[scenarioId].descriptionKey)
    : t(freeHint(news));
  const choose = (value: string) => {
    if (value === NEWS) return news?.onChoose();
    onScenario(value === FREE ? null : (value as ScenarioId));
  };

  return (
    <div className="conquest-field">
      <label htmlFor="conquest-scenario">{t('conquest.setup.origin')}</label>
      <select
        id="conquest-scenario"
        value={scenarioId ?? (news?.isChosen ? NEWS : FREE)}
        disabled={disabled}
        aria-describedby="conquest-scenario-hint"
        onChange={(event) => choose(event.target.value)}
      >
        {!asPresident && (
          <option value={FREE}>{t(news ? 'conquest.setup.invented' : 'conquest.setup.free')}</option>
        )}
        {news && <NewsOption isReady={news.isReady} />}
        {(hasEras ? SCENARIOS_BY_YEAR : []).map((id) => {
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
