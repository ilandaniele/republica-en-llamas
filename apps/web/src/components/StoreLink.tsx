import { useTranslation } from 'react-i18next';
import { ENTITLEMENT_PRODUCTS } from '@republica/game-engine';
import { trackPurchaseStarted } from '../lib/analytics.js';
import { STORE_URL } from '../lib/store.js';
import { formatNumber } from '../lib/locale.js';

const { id: entitlement, price } = ENTITLEMENT_PRODUCTS.full_access;

interface StoreLinkProps {
  labelKey?: 'store.get' | 'store.keepGoverning';
}

/** The store only sells Full Access, so this is the one purchase the game offers. */
export function StoreLink({ labelKey = 'store.get' }: StoreLinkProps) {
  const { t } = useTranslation();
  const amount = formatNumber(price, { minimumFractionDigits: 2 });

  return (
    <div className="text-center">
      <a
        href={STORE_URL}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackPurchaseStarted({ entitlement, price })}
        className="flex min-h-[48px] w-full items-center justify-center bg-gold-500 px-5 py-2 font-mono font-bold text-navy-900 transition-[transform,background-color] duration-150 ease-out hover:bg-gold-400 active:scale-[0.97]"
      >
        {t(labelKey, { price: t('store.price', { price: amount }) })}
        <span className="sr-only"> {t('common.opensNewTab')}</span>
      </a>
      <p className="mt-2 font-mono text-xs text-smoke-300">{t('store.howItWorks')}</p>
    </div>
  );
}
