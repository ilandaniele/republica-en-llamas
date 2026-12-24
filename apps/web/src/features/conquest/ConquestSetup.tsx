import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { CONQUEST_PROVINCE_IDS, HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { ConquestStart, ScenarioId } from '@republica/game-engine';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { prefetchOnIntent } from '../../app/routes.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { ScenarioIllustration } from '../../components/illustrations/ScenarioIllustration.js';
import { BackLink } from './BackLink.js';
import { GameModePicker } from './GameModePicker.js';
import { requestConquestTicket } from './cloud/cloudApi.js';
import { useConquestStore } from './conquestStore.js';
import { HomeProvinceMap } from './HomeProvinceMap.js';
import { provinceName } from './labels.js';
import { SCENARIOS_BY_YEAR } from './scenarioOrder.js';
import { ScenarioPicker } from './ScenarioPicker.js';
import { StartModePicker } from './StartModePicker.js';

const PROVINCES = [...CONQUEST_PROVINCE_IDS].sort((a, b) => provinceName(a).localeCompare(provinceName(b)));

const START_LABELS: Record<ConquestStart, string> = {
  civilian: 'conquest.setup.start',
  president: 'conquest.mode.startPresident',
  voter: 'conquest.mode.startVoter',
};

/** New conquest game: who you are, where and when you start, and whether war is on the table. */
export function ConquestSetup() {
  const { t } = useTranslation();
  const start = useConquestStore((s) => s.start);
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState('');
  const [home, setHome] = useState('14');
  const [warMode, setWarMode] = useState(false);
  const [prefersWorld, setPrefersWorld] = useState(true);
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null);
  const [startAs, setStartAs] = useState<ConquestStart>('civilian');
  const [starting, setStarting] = useState(false);
  const { user } = useAuth();
  const { hasEntitlement } = useEntitlements();
  const isLocked = (id: ScenarioId) => !hasEntitlement(HISTORICAL_SCENARIOS[id].entitlementRequired);
  const locked = scenarioId !== null && isLocked(scenarioId);
  const firstUnlocked = SCENARIOS_BY_YEAR.find((id) => !isLocked(id)) ?? null;
  const asPresident = scenarioId !== null && startAs === 'president';
  const asVoter = startAs === 'voter';
  const isWorld = prefersWorld && !asVoter;

  const chooseMode = (mode: ConquestStart) => {
    setStartAs(mode);
    if (mode !== 'president') setScenarioId(null);
    else if (scenarioId === null || locked) setScenarioId(firstUnlocked);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (locked || starting) return;
    const options = {
      playerName,
      home,
      warMode,
      world: isWorld,
      openingCard: true,
      startAs,
      ...(scenarioId && { scenarioId }),
    };
    if (!user || asVoter || isWorld) return start(options);
    setStarting(true);
    const ticket = await requestConquestTicket();
    // The account's game may have arrived from the cloud meanwhile; it is not replaced.
    if (!useConquestStore.getState().game) start(options, ticket);
    setStarting(false);
  };

  return (
    <div className="conquest-setup">
      <SceneBackdrop scene="mesa" quiet />
      <BackLink />
      <h1 className="conquest-setup-title">{t('conquest.title')}</h1>
      <p className="conquest-setup-intro">{t(asVoter ? 'conquest.voter.intro' : 'conquest.intro')}</p>
      <form onSubmit={submit} className="conquest-setup-form">
        <StartModePicker value={startAs} presidentLocked={!firstUnlocked} onChange={chooseMode} />
        {!asVoter && <GameModePicker isWorld={isWorld} onChange={setPrefersWorld} />}
        <ScenarioPicker
          scenarioId={scenarioId}
          asPresident={asPresident}
          isLocked={isLocked}
          onScenario={setScenarioId}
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
        <div className="conquest-setup-scene">
          {asPresident ? (
            <ScenarioIllustration id={scenarioId} />
          ) : (
            <HomeProvinceMap home={home} onChoose={setHome} />
          )}
        </div>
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
        <button type="submit" className="play-button" disabled={locked || starting}>
          {t(START_LABELS[startAs])}
        </button>
        <p className="conquest-muted">
          {t(user ? 'conquest.cloud.account' : 'conquest.cloud.guest')}
          {asVoter && ` ${t('conquest.voter.unranked')}`}
          {isWorld && ` ${t('conquest.world.ui.unranked')}`}
        </p>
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
