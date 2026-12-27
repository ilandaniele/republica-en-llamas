import { useTranslation } from 'react-i18next';
import { HISTORICAL_SCENARIOS, SCENARIO_CALENDARS, SITUATION_IDS } from '@republica/game-engine';
import type { ScenarioId } from '@republica/game-engine';
import { useGameImage } from '../../hooks/useGameImage.js';
import { SCENARIOS_BY_YEAR } from './scenarioOrder.js';
import { eraOf, startHint, startImage } from './startingPoint.js';
import type { StartingPoint } from './startingPoint.js';

interface ScenarioPickerProps {
  start: StartingPoint;
  isLocked: (id: ScenarioId) => boolean;
  onStart: (start: StartingPoint) => void;
  hasEras?: boolean;
  /** Offers every way today can begin; a match online only begins as it is. */
  today?: {
    /** Whether the server has read any real news yet. */
    hasNews: boolean;
  };
  disabled?: boolean;
}

function TodayOptions({ hasNews }: NonNullable<ScenarioPickerProps['today']>) {
  const { t } = useTranslation();
  return (
    <>
      <optgroup label={t('conquest.setup.group.today')}>
        <option value="free">{t('conquest.setup.invented')}</option>
        <option value="news" disabled={!hasNews}>
          {t(hasNews ? 'conquest.setup.news' : 'conquest.setup.newsMissing')}
        </option>
      </optgroup>
      <optgroup label={t('conquest.setup.group.troubles')}>
        {SITUATION_IDS.map((id) => (
          <option key={id} value={id}>
            {t(`conquest.situation.${id}.label`)}
          </option>
        ))}
      </optgroup>
    </>
  );
}

function EraOptions({ isLocked }: Pick<ScenarioPickerProps, 'isLocked'>) {
  const { t } = useTranslation();
  return (
    <optgroup label={t('conquest.setup.group.eras')}>
      {SCENARIOS_BY_YEAR.map((id) => (
        <option key={id} value={id} disabled={isLocked(id)}>
          {t(isLocked(id) ? 'conquest.setup.scenarioLocked' : 'conquest.setup.scenarioOption', {
            year: SCENARIO_CALENDARS[id].startYear,
            label: t(HISTORICAL_SCENARIOS[id].labelKey),
          })}
        </option>
      ))}
    </optgroup>
  );
}

function hintFor({ start, isLocked, today }: ScenarioPickerProps): string {
  const era = eraOf(start);
  if (era && isLocked(era)) return 'conquest.setup.lockedHint';
  if (start === 'news') return 'conquest.setup.newsHint';
  return startHint(start) ?? (today ? 'conquest.setup.inventedHint' : 'conquest.setup.freeHint');
}

/** Today's country, today in some kind of trouble, or a scenario from another era. */
export function ScenarioPicker(props: ScenarioPickerProps) {
  const { start, isLocked, onStart, hasEras = true, today, disabled = false } = props;
  const { t } = useTranslation();
  const picture = useGameImage(startImage(start));
  return (
    <div className="conquest-field">
      <label htmlFor="conquest-scenario">{t('conquest.setup.origin')}</label>
      <select
        id="conquest-scenario"
        value={start}
        disabled={disabled}
        aria-describedby="conquest-scenario-hint"
        onChange={(event) => onStart(event.target.value as StartingPoint)}
      >
        {today ? <TodayOptions {...today} /> : <option value="free">{t('conquest.setup.free')}</option>}
        {hasEras && <EraOptions isLocked={isLocked} />}
      </select>
      <p id="conquest-scenario-hint" className="conquest-muted">
        {t(hintFor(props))}
      </p>
      {picture && <img className="conquest-start-picture" src={picture} width={1200} height={675} alt="" />}
    </div>
  );
}
