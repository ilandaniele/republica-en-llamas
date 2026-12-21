import { useTranslation } from 'react-i18next';
import type { ConquestLogEntry, ConquestState } from '@republica/game-engine';
import { officeName, provinceName } from './labels.js';
import type { Translate } from './labels.js';

const VISIBLE_ENTRIES = 6;

function describe(t: Translate, entry: ConquestLogEntry): string {
  switch (entry.kind) {
    case 'election':
    case 'reelection': {
      const outcome = entry.won ? 'Won' : 'Lost';
      return t(`conquest.log.${entry.kind}${outcome}`, {
        turn: entry.turn,
        office: officeName(t, entry.office),
        share: Math.round(entry.share),
        rival: Math.round(entry.rival),
      });
    }
    case 'battle':
      return t(entry.won ? 'conquest.log.battleWon' : 'conquest.log.battleLost', {
        turn: entry.turn,
        force: t(`conquest.force.${entry.attacker}`),
        from: provinceName(entry.from),
        to: provinceName(entry.to),
      });
    case 'event':
      return t('conquest.log.event', {
        turn: entry.turn,
        title: t(`conquest.card.${entry.cardId}.title`, { province: provinceName(entry.province) }),
      });
    case 'ousted':
      return t('conquest.log.ousted', {
        turn: entry.turn,
        headline: t(`gameover.${entry.reason}.headline`),
      });
    default:
      return t(`conquest.log.${entry.kind}`, { turn: entry.turn });
  }
}

/** Latest news first: elections, battles, events and changes of power. */
export function ConquestLog({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const entries = game.log.slice(-VISIBLE_ENTRIES).reverse();
  return (
    <section className="conquest-log" aria-labelledby="conquest-log-title">
      <h2 id="conquest-log-title" className="conquest-panel-heading">
        {t('conquest.log.title')}
      </h2>
      {entries.length ? (
        <ol aria-live="polite">
          {entries.map((entry, index) => (
            <li key={game.log.length - index} data-kind={entry.kind}>
              {describe(t, entry)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="conquest-muted">{t('conquest.log.empty')}</p>
      )}
    </section>
  );
}
