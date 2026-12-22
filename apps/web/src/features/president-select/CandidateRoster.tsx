import { useTranslation } from 'react-i18next';
import { PixelPortrait } from '../../components/illustrations/PixelPortrait.js';
import { candidateName, ROSTER } from './candidates.js';
import type { Candidate } from './candidates.js';

interface Props {
  selected: Candidate;
  canPlay: (id: string) => boolean;
  onSelect: (candidate: Candidate) => void;
}

export function CandidateRoster({ selected, canPlay, onSelect }: Props) {
  const { t } = useTranslation();
  return (
    <ul className="roster" aria-label={t('presidentSelect.title')}>
      {ROSTER.map((candidate) => {
        const locked = !canPlay(candidate.id);
        return (
          <li key={candidate.id}>
            <button
              type="button"
              className="roster-face"
              aria-pressed={candidate.id === selected.id}
              aria-label={
                locked ? `${candidateName(candidate)}, ${t('store.fullAccess')}` : candidateName(candidate)
              }
              data-locked={locked}
              onClick={() => onSelect(candidate)}
            >
              <PixelPortrait id={candidate.id} px={76} />
              <span>{candidate.id === 'cristina' ? candidate.name : candidate.lastName}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
