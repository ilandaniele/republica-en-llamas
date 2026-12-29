import { useTranslation } from 'react-i18next';
import { MARCH_EFFECT, VOLUNTEER_EFFECT } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { EffectChips } from '../EffectChips.js';
import { effectMarks, signed } from '../labels.js';
import './voter.css';

/** What a citizen does outside work: earn a bit more, march against the government or help the neighbours. */
export function VoterActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { governmentSupport, ...marchGains } = MARCH_EFFECT;
  const { funds, ...volunteerGains } = VOLUNTEER_EFFECT;
  return (
    <div className="conquest-actionbar-grid voter-actions">
      {!game.world && (
        <ActionButton game={game} action={{ type: 'fundraise' }}>
          {t('conquest.voter.oddJob')}
        </ActionButton>
      )}
      <ActionButton game={game} action={{ type: 'march' }} icon="megaphone">
        <strong>{t('conquest.voter.march')}</strong>
        <EffectChips marks={effectMarks(t, marchGains)} />
        <small className="conquest-action-effects">
          {t('conquest.voter.marchEffect', { support: signed(governmentSupport) })}
        </small>
      </ActionButton>
      <ActionButton game={game} action={{ type: 'volunteer' }} cost={-funds} icon="heart">
        <strong>{t('conquest.voter.volunteer')}</strong>
        <EffectChips marks={effectMarks(t, volunteerGains)} />
      </ActionButton>
    </div>
  );
}
