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
        className="play-button flex w-full items-center justify-center"
      >
        {t(labelKey, { price: t('store.price', { price: amount }) })}
        <span className="sr-only"> {t('common.opensNewTab')}</span>
      </a>
      <p className="mt-3 text-sm text-smoke-300">{t('store.howItWorks')}</p>
    </div>
  );
}
