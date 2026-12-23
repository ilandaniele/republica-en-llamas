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

const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: ['#8cbce6', '#ffffff', '#f7b733'][i % 3],
  animationDelay: `${(i * 53) % 700}ms`,
  animationDuration: `${1500 + ((i * 71) % 900)}ms`,
}));

/** Paper thrown from the galleries when Congress passes a law. */
export function LawConfetti() {
  return (
    <div className="law-confetti" aria-hidden="true">
      {CONFETTI.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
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
