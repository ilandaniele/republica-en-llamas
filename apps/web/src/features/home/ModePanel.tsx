import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { Difficulty, RunMode } from '@republica/game-engine';
import { prefetchOnIntent } from '../../app/routes.js';
import { PaywallModal } from '../../components/PaywallModal.js';
import type { ResumableRun } from '../../hooks/useResumableRuns.js';
import { useGameStore } from '../../stores/gameStore.js';
import { CareerSetup } from './CareerSetup.js';
import { DailyCapBanner } from './DailyCapBanner.js';
import { DifficultyPicker } from './DifficultyPicker.js';
import { EraPicker } from './EraPicker.js';
import type { HomeMode } from './homeModes.js';
import { useRunLauncher } from './useRunLauncher.js';

/** Which run in progress each menu entry starts over. */
const REPLACED_RUN: Partial<Record<HomeMode, RunMode>> = {
  president: 'classic',
  eras: 'classic',
  daily: 'classic',
  career: 'career',
};

export function ModePanel({ mode, runs }: { mode: HomeMode; runs: ResumableRun[] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const careerStart = useGameStore((s) => s.careerStart);
  const setCareerStart = useGameStore((s) => s.setCareerStart);
  const { startNormal, startDaily, startEra, lockedEra, closePaywall } = useRunLauncher();
  const office = careerStart ?? 'mayor';

  const play = (label: string, onClick: () => void) => (
    <button type="button" className="play-button" onClick={onClick}>
      {t(label)}
    </button>
  );
  const difficultyPicker = <DifficultyPicker value={difficulty} onChange={setDifficulty} />;

  const setup: Record<HomeMode, ReactNode> = {
    president: (
      <>
        {difficultyPicker}
        {play('home.play', () => void startNormal(difficulty))}
      </>
    ),
    conquest: (
      <div className="home-play-row">
        <button
          type="button"
          className="play-button"
          onClick={() => navigate('/conquista')}
          {...prefetchOnIntent('conquest')}
        >
          {t('home.play')}
        </button>
        <button
          type="button"
          className="play-button"
          data-tone="secondary"
          onClick={() => navigate('/conquista/online')}
          {...prefetchOnIntent('conquestOnline')}
        >
          {t('home.playOnline')}
        </button>
      </div>
    ),
    career: (
      <>
        <CareerSetup office={office} onChange={setCareerStart} />
        {difficultyPicker}
        {play('home.play', () => void startNormal(difficulty, office))}
      </>
    ),
    eras: <EraPicker onChoose={(era) => void startEra(era)} />,
    daily: play('home.play', () => void startDaily()),
    debate: (
      <button
        type="button"
        className="play-button"
        onClick={() => navigate('/debate')}
        {...prefetchOnIntent('debatePractice')}
      >
        {t('home.play')}
      </button>
    ),
  };
  const replacedMode = REPLACED_RUN[mode];
  const replacesRun = runs.some((run) => run.mode === replacedMode);

  return (
    <section className="home-panel" aria-labelledby="home-mode-title">
      <h2 id="home-mode-title">{t(`home.mode.${mode}.name`)}</h2>
      <p className="home-panel-intro">{t(`home.mode.${mode}.intro`)}</p>
      {replacedMode && <DailyCapBanner />}
      {replacesRun && <p className="home-note">{t(`home.replacesRun.${replacedMode}`)}</p>}
      {setup[mode]}
      {lockedEra && (
        <PaywallModal entitlement="mode_historical" triggerPoint="scenario_select" onClose={closePaywall} />
      )}
    </section>
  );
}
