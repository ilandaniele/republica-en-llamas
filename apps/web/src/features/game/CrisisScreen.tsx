import { useTranslation } from 'react-i18next';
import type { CrisisType } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { useSoundCue } from '../../hooks/useSounds.js';
import { Icon, type IconName } from '../../components/Icon.js';
import './crisisScreen.css';

const CRISIS_ICONS: Record<CrisisType, IconName> = {
  debtCrisis: 'banknote',
  hyperinflationSpiral: 'flame',
  socialUnrest: 'fist',
  legislativeRebellion: 'building',
  impeachmentAttempt: 'scale',
};

export default function CrisisScreen() {
  const { t } = useTranslation();
  const gameState = useGameStore((s) => s.gameState);
  const dismissCrisisScreen = useGameStore((s) => s.dismissCrisisScreen);
  useSoundCue('playCrisisAlert');

  if (!gameState) return null;

  return (
    <div className="crisis-screen">
      <section className="crisis-panel">
        <h1>{t('crisis.title')}</h1>
        <p className="crisis-intro">{t('crisis.intro')}</p>
        <ul>
          {gameState.activeCrises.map((crisis) => {
            const turnsLeft = crisis.turnsToResolve - crisis.turnsActive;
            return (
              <li key={crisis.type}>
                <Icon name={CRISIS_ICONS[crisis.type]} />
                <div>
                  <h2>{t(`crisis.${crisis.type}.title`)}</h2>
                  <p>{t(`crisis.${crisis.type}.description`)}</p>
                  <p className="crisis-deadline">{t('crisis.deadline', { count: turnsLeft })}</p>
                  <div className="crisis-timer">
                    <div style={{ width: `${(turnsLeft / crisis.turnsToResolve) * 100}%` }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <button type="button" className="play-button" onClick={dismissCrisisScreen}>
          {t('crisis.face')}
        </button>
      </section>
    </div>
  );
}
