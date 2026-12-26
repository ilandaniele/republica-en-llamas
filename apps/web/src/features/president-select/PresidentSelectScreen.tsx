import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { canPlayPresident, HISTORICAL_SCENARIOS } from '@republica/game-engine';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { PaywallModal } from '../../components/PaywallModal.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { crisisSecondsPerTurn } from '../../lib/crisisExpress.js';
import { isDailyRun, useGameStore } from '../../stores/gameStore.js';
import { usePreferencesStore } from '../../stores/preferencesStore.js';
import { candidateName, ROSTER } from './candidates.js';
import { CandidateRoster } from './CandidateRoster.js';
import { CandidateSheet } from './CandidateSheet.js';
import './president-select.css';

const DEFAULT_CANDIDATE = ROSTER.find(({ id }) => id === 'populista')!;

export default function PresidentSelectScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const setPresidentId = useGameStore((s) => s.setPresidentId);
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const setCrisisExpress = useGameStore((s) => s.setCrisisExpress);
  const careerStart = useGameStore((s) => s.careerStart);
  const isDaily = useGameStore((s) => isDailyRun(s.runConfig));
  const scenarioId = useGameStore((s) => s.scenarioId);
  const setScenario = useGameStore((s) => s.setScenario);
  const crisisSeconds = crisisSecondsPerTurn(usePreferencesStore((s) => s.extendedTime));
  const [selected, setSelected] = useState(DEFAULT_CANDIDATE);
  const [paywall, setPaywall] = useState<'presidents_pack' | 'mode_crisis_express' | null>(null);
  const { hasEntitlement, entitlements } = useEntitlements();

  const canPlay = (id: string) => canPlayPresident(id, entitlements);
  const canUseCrisisExpress = hasEntitlement('mode_crisis_express') || hasEntitlement('full_access');
  const locked = !canPlay(selected.id);

  const toggleCrisisExpress = () => {
    if (!canUseCrisisExpress && !isCrisisExpress) setPaywall('mode_crisis_express');
    else setCrisisExpress(!isCrisisExpress);
  };

  const confirm = () => {
    if (locked) return setPaywall('presidents_pack');
    setPresidentId(selected.id);
    navigate('/game');
  };

  const leave = () => {
    setScenario(null);
    navigate('/');
  };

  return (
    <div className="president-select">
      <SceneBackdrop scene="balcon" quiet />
      <header>
        <button type="button" className="president-select-back" onClick={leave}>
          {t('common.backHome')}
        </button>
        <h1>{t('presidentSelect.title')}</h1>
        {scenarioId && <p className="president-select-era">{t(HISTORICAL_SCENARIOS[scenarioId].labelKey)}</p>}
      </header>
      <div className="president-select-board">
        <CandidateRoster selected={selected} canPlay={canPlay} onSelect={setSelected} />
        <CandidateSheet candidate={selected} />
        {!careerStart && !isDaily && (
          <button
            type="button"
            className="crisis-express"
            aria-pressed={isCrisisExpress}
            onClick={toggleCrisisExpress}
          >
            <span>
              <strong>Crisis Express</strong>
              <small>{t('presidentSelect.crisisExpress', { seconds: crisisSeconds })}</small>
            </span>
            <em>
              {canUseCrisisExpress ? t(isCrisisExpress ? 'common.yes' : 'common.no') : t('store.fullAccess')}
            </em>
          </button>
        )}
      </div>
      <div className="president-select-confirm">
        <button
          type="button"
          className="play-button"
          data-tone={locked ? 'secondary' : 'primary'}
          onClick={confirm}
        >
          {t(locked ? 'presidentSelect.unlock' : 'presidentSelect.confirm', {
            name: candidateName(selected),
          })}
        </button>
      </div>
      {paywall && (
        <PaywallModal
          entitlement={paywall}
          triggerPoint="president_select"
          onClose={() => setPaywall(null)}
        />
      )}
    </div>
  );
}
