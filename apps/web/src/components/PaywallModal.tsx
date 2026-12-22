import { useEffect, useId } from 'react';
import { Link } from 'react-router';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ENTITLEMENT_PRODUCTS, HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { EntitlementId } from '@republica/game-engine';
import { StoreLink } from './StoreLink.js';
import { Modal } from './Modal.js';
import { useAuth } from '../hooks/useAuth.js';
import { getFeatureFlag, trackExperimentStarted, trackPaywallShown } from '../lib/analytics.js';

const FULL_ACCESS_INCLUDES: { key: string; total?: number }[] = [
  { key: 'store.includes.presidents', total: ENTITLEMENT_PRODUCTS.presidents_pack.unlocks.length },
  { key: 'store.includes.scenarios', total: Object.keys(HISTORICAL_SCENARIOS).length },
  { key: 'store.includes.crisisExpress' },
  { key: 'store.includes.runs' },
];

interface Props {
  entitlement: Exclude<EntitlementId, 'opposition_pack' | 'remove_ads'>;
  triggerPoint: string;
  onClose: () => void;
}

export function PaywallModal({ entitlement, triggerPoint, onClose }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const titleId = useId();
  const ctaCopyVariant = getFeatureFlag('paywall_cta_copy') ?? 'comprar';

  useEffect(() => {
    trackExperimentStarted({ experiment: 'paywall_cta_copy', variant: ctaCopyVariant });
    trackPaywallShown({ entitlement, trigger_point: triggerPoint, ab_variant: ctaCopyVariant });
  }, [entitlement, triggerPoint, ctaCopyVariant]);

  return (
    <AnimatePresence>
      <Modal
        aria-labelledby={titleId}
        onEscape={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.75)' }}
        onClick={onClose}
      >
        <m.div
          initial={{ scale: 0.95, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 12 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="max-h-full w-full max-w-sm overflow-y-auto overscroll-contain border border-gold-600 bg-navy-800 p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-5 text-center">
            <div className="mb-3 text-4xl" aria-hidden="true">
              🔒
            </div>
            <h2 id={titleId} className="font-serif text-xl font-bold text-smoke-100">
              {t(`store.locked.${entitlement}`)}
            </h2>
          </div>

          <ul className="mb-5 space-y-1 border border-navy-600 bg-navy-900 p-4">
            {FULL_ACCESS_INCLUDES.map(({ key, total }) => (
              <li key={key} className="flex gap-2 font-mono text-xs text-smoke-300">
                <span className="text-gold-400" aria-hidden="true">
                  ✓
                </span>
                <span>{t(key, { total })}</span>
              </li>
            ))}
          </ul>

          <StoreLink
            labelKey={ctaCopyVariant === 'seguir_gobernando' ? 'store.keepGoverning' : 'store.get'}
          />

          {user && (
            <Link
              to="/profile"
              className="mt-2 flex min-h-[44px] items-center justify-center font-mono text-xs text-gold-400 underline"
            >
              {t('store.redeemInProfile')}
            </Link>
          )}

          <button
            onClick={onClose}
            className="mt-1 min-h-[44px] w-full py-2 font-mono text-xs text-smoke-400 hover:text-smoke-200"
          >
            {t('store.later')}
          </button>
        </m.div>
      </Modal>
    </AnimatePresence>
  );
}
