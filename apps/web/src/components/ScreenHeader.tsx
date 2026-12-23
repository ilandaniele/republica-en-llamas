import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon.js';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

/** Title of a secondary screen, with the way back to the menu. */
export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <header className="screen-header">
      <button className="quiet-button" onClick={() => navigate('/')}>
        <Icon name="chevronLeft" /> {t('common.back')}
      </button>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
}
