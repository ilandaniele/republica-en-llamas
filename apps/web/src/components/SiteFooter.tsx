import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { prefetchOnIntent } from '../app/routes.js';

const LINK = 'inline-flex min-h-[44px] items-center text-smoke-300 underline hover:text-smoke-100';

export function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="site-footer mt-8 text-center font-mono text-xs">
      <nav aria-label={t('legal.links')} className="flex flex-wrap justify-center gap-x-6">
        <Link to="/terminos" {...prefetchOnIntent('terms')} className={LINK}>
          {t('legal.terms')}
        </Link>
        <a href="/privacidad.html" hrefLang="es" className={LINK}>
          {t('legal.privacy')}
        </a>
      </nav>
    </footer>
  );
}
