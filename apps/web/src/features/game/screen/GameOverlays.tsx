import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { shockLabel } from '../../../lib/shockLabel.js';
import { Icon } from '../../../components/Icon.js';

export function MilestoneToast({ milestone }: { milestone: number | null }) {
  const { t } = useTranslation();
  return (
    <AnimatePresence>
      {milestone && (
        <m.div
          key="milestone-toast"
          role="status"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="fixed inset-x-0 bottom-14 z-40 mx-auto w-fit max-w-[80vw] rounded-lg bg-smoke-100 px-5 py-3 text-center text-base font-semibold text-navy-900 shadow-xl"
        >
          <Icon name="star" /> {t(`milestone.${milestone}`)}
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function ActiveShocks({ shocks }: { shocks: GameState['activeShocks'] }) {
  const { t } = useTranslation();
  if (shocks.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {shocks.map((shock) => (
        <span key={shock.id} className="rounded-full bg-navy-700 px-4 py-1 text-sm text-gold-300">
          {t('game.activeShock', { shock: shockLabel(shock.name), count: shock.turnsRemaining })}
        </span>
      ))}
    </div>
  );
}
