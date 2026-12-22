import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { prefetchOnIntent } from '../../app/routes.js';

export function BackLink() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="conquest-link"
      onClick={() => navigate('/')}
      {...prefetchOnIntent('home')}
    >
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="square" />
      </svg>
      {t('conquest.back')}
    </button>
  );
}
