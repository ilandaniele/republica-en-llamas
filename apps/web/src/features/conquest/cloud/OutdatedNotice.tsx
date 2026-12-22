import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { useAuth } from '../../../hooks/useAuth.js';
import { ConfirmAction } from '../ConfirmAction.js';
import { useConquestStore } from '../conquestStore.js';

/** Tells the player their game began under older rules: it goes on, but it cannot enter the ranking. */
export function OutdatedNotice({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isOutdated = useConquestStore((s) => s.record === null);
  const abandon = useConquestStore((s) => s.abandon);
  if (!isOutdated || game.isOver) return null;
  return (
    <section className="conquest-outdated" aria-label={t('conquest.rank.out')}>
      <p>{t('conquest.rank.outdated')}</p>
      <ConfirmAction
        label={t(user ? 'conquest.rank.startRanked' : 'conquest.rank.startNew')}
        question={t('conquest.rank.startConfirm', { turn: game.turn, score: game.score })}
        confirmLabel={t('conquest.rank.startConfirmed')}
        onConfirm={abandon}
      />
    </section>
  );
}
