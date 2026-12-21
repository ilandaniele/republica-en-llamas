import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { CONQUEST_PROVINCE_IDS, HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { ConquestStart, ScenarioId } from '@republica/game-engine';
import { prefetchOnIntent } from '../../app/routes.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { BackLink } from './BackLink.js';
import { useConquestStore } from './conquestStore.js';
import { provinceName } from './labels.js';
import { ScenarioPicker } from './ScenarioPicker.js';

const PROVINCES = [...CONQUEST_PROVINCE_IDS].sort((a, b) => provinceName(a).localeCompare(provinceName(b)));

/** New conquest game: who you are, where and when you start, and whether war is on the table. */
export function ConquestSetup() {
  const { t } = useTranslation();
  const start = useConquestStore((s) => s.start);
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState('');
  const [home, setHome] = useState('14');
  const [warMode, setWarMode] = useState(false);
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null);
  const [startAs, setStartAs] = useState<ConquestStart>('civilian');
  const { hasEntitlement } = useEntitlements();
  const isLocked = (id: ScenarioId) => !hasEntitlement(HISTORICAL_SCENARIOS[id].entitlementRequired);
  const locked = scenarioId !== null && isLocked(scenarioId);
  const asPresident = scenarioId !== null && startAs === 'president';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (locked) return;
    start({ playerName, home, warMode, ...(scenarioId && { scenarioId, startAs }) });
  };

  return (
    <div className="conquest-setup">
      <BackLink />
      <h1 className="conquest-setup-title">{t('conquest.title')}</h1>
      <p className="conquest-setup-intro">{t('conquest.intro')}</p>
      <form onSubmit={submit} className="conquest-setup-form">
        <ScenarioPicker
          scenarioId={scenarioId}
          startAs={startAs}
          isLocked={isLocked}
          onScenario={setScenarioId}
          onStartAs={setStartAs}
        />
        {!asPresident && (
          <>
            <label className="conquest-field">
              <span>{t('conquest.setup.name')}</span>
              <input
                value={playerName}
                maxLength={24}
                placeholder={t('conquest.setup.namePlaceholder')}
                onChange={(event) => setPlayerName(event.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="conquest-field">
              <span>{t('conquest.setup.home')}</span>
              <select value={home} onChange={(event) => setHome(event.target.value)}>
                {PROVINCES.map((id) => (
                  <option key={id} value={id}>
                    {provinceName(id)}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <div className="conquest-toggle">
          <input
            id="conquest-war-mode"
            type="checkbox"
            checked={warMode}
            aria-describedby="conquest-war-hint"
            onChange={(event) => setWarMode(event.target.checked)}
          />
          <div>
            <label htmlFor="conquest-war-mode">{t('conquest.setup.war')}</label>
            <p id="conquest-war-hint" className="conquest-muted">
              {t('conquest.setup.warHint')}
            </p>
          </div>
        </div>
        <button
          type="submit"
          className="conquest-button conquest-setup-start"
          data-tone="primary"
          disabled={locked}
        >
          {t('conquest.setup.start')}
        </button>
        <p className="conquest-muted">{t('conquest.localOnly')}</p>
      </form>
      <button
        type="button"
        className="conquest-button conquest-online-link"
        onClick={() => navigate('/conquista/online')}
        {...prefetchOnIntent('conquestOnline')}
      >
        {t('conquest.online.menu')}
      </button>
    </div>
  );
}
