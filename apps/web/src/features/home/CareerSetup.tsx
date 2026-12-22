import { useTranslation } from 'react-i18next';
import { CAREER_START_OFFICES, type CareerStartOffice } from '@republica/game-engine';

interface Props {
  office: CareerStartOffice;
  onChange: (office: CareerStartOffice) => void;
}

export function CareerSetup({ office, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <fieldset className="home-career">
      <legend>{t('career.start')}</legend>
      <div className="home-career-options">
        {CAREER_START_OFFICES.map((value) => (
          <button key={value} type="button" aria-pressed={office === value} onClick={() => onChange(value)}>
            {t(`career.office.${value}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
