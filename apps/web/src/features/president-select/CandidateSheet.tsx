import { useTranslation } from 'react-i18next';
import { partyForPresident } from '@republica/game-engine';
import { PixelPortrait } from '../../components/illustrations/PixelPortrait.js';
import { candidateName } from './candidates.js';
import type { Candidate } from './candidates.js';

export function CandidateSheet({ candidate }: { candidate: Candidate }) {
  const { t } = useTranslation();
  const party = partyForPresident(candidate.id)!;
  return (
    <section className="candidate" aria-live="polite">
      <div className="candidate-portrait">
        <PixelPortrait id={candidate.id} px={200} />
      </div>
      <div className="candidate-facts">
        <h2>{candidateName(candidate)}</h2>
        <p className="candidate-nickname">{t(`president.${candidate.id}.title`)}</p>
        <p className="candidate-party">{t(`party.${party}.label`)}</p>
        <p className="candidate-agenda">{t(`party.${party}.agenda`)}</p>
        <p className="candidate-story">{t(`president.${candidate.id}.description`)}</p>
        <dl className="candidate-traits">
          <div data-tone="good">
            <dt>{t('presidentSelect.strength')}</dt>
            <dd>{t(`president.${candidate.id}.bonus`)}</dd>
          </div>
          <div data-tone="bad">
            <dt>{t('presidentSelect.weakness')}</dt>
            <dd>{t(`president.${candidate.id}.weakness`)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
