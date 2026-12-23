import { useTranslation } from 'react-i18next';
import type { Crisis } from '@republica/game-engine';
import { Icon } from '../../components/Icon.js';
import './crisisAlert.css';

interface Props {
  crises: Crisis[];
}

export function CrisisAlert({ crises }: Props) {
  const { t } = useTranslation();
  if (crises.length === 0) return null;

  return (
    <div role="alert" className="crisis-alert">
      <p>
        <Icon name="siren" /> {t('crisis.alert', { count: crises.length })}
      </p>
      <ul>
        {crises.map((crisis) => (
          <li key={crisis.type}>
            <span>{t(`crisis.${crisis.type}.alert`)}</span>
            <strong>
              {t('crisis.deadline', { count: Math.max(0, crisis.turnsToResolve - crisis.turnsActive) })}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
