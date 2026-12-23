import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from '../../components/LanguageSelector.js';
import { SiteFooter } from '../../components/SiteFooter.js';
import { TERMS } from './termsContent.js';
import { Icon } from '../../components/Icon.js';

export default function TermsScreen() {
  const { t, i18n } = useTranslation();
  const terms = TERMS[i18n.language === 'en' ? 'en' : 'es'];

  return (
    <div className="mx-auto min-h-screen max-w-2xl p-6">
      <div className="mb-6 flex flex-col items-start gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center text-sm text-smoke-300 hover:text-smoke-100"
        >
          <Icon name="chevronLeft" /> {t('common.backHome')}
        </Link>
        <LanguageSelector />
      </div>
      <h1 className="mb-2 text-[clamp(36px,6vw,56px)] leading-none">{t('legal.terms')}</h1>
      <p className="mb-4 text-smoke-400">{terms.updated}</p>
      <p>{terms.intro}</p>
      {terms.sections.map(({ title, paragraphs, link }) => (
        <section key={title} className="mt-8">
          <h2 className="mb-2 text-xl font-bold text-smoke-100">{title}</h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="mb-3 text-smoke-200">
              {paragraph}
            </p>
          ))}
          {link && (
            <a
              href={link.href}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-gold-400 px-4 font-bold text-gold-400 transition-transform duration-150 active:scale-[0.97]"
            >
              {link.label}
            </a>
          )}
        </section>
      ))}
      <SiteFooter />
    </div>
  );
}
