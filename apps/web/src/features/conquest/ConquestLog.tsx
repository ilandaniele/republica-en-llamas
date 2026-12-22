import { useTranslation } from 'react-i18next';
import type { ConquestLogEntry, ConquestState } from '@republica/game-engine';
import { cardPlaces, officeName, provinceName } from './labels.js';
import type { Translate } from './labels.js';
import { isPoliticsEntry, politicsLogText } from './politics/politicsLog.js';
import { lawNewsText } from './presidency/lawNews.js';
import { isLifeEntry, lifeLogText } from './trades/lifeLog.js';

const VISIBLE_ENTRIES = 6;

const outcome = ({ won }: { won: boolean }) => (won ? 'Won' : 'Lost');

type LocalEntry = Extract<ConquestLogEntry, { kind: 'protest' | 'cells_exposed' | 'rising' | 'joined' }>;

const LOCAL_KINDS: ReadonlySet<string> = new Set<LocalEntry['kind']>([
  'protest',
  'cells_exposed',
  'rising',
  'joined',
]);

const isLocalEntry = (entry: ConquestLogEntry): entry is LocalEntry => LOCAL_KINDS.has(entry.kind);

/** Text key of what happened in one province's streets. */
function localNews(entry: LocalEntry): string {
  if (entry.kind === 'protest') return `protest.${entry.backfired ? 'backfired' : entry.method}`;
  if (entry.kind === 'rising') return `rising${outcome(entry)}`;
  return entry.kind;
}

type ElectionEntry = Extract<ConquestLogEntry, { kind: 'election' | 'reelection' }>;

function electionText(t: Translate, entry: ElectionEntry): string {
  return t(`conquest.log.${entry.kind}${outcome(entry)}`, {
    turn: entry.turn,
    office: officeName(t, entry.office),
    share: Math.round(entry.share),
    rival: Math.round(entry.rival),
  });
}

function describe(t: Translate, entry: ConquestLogEntry, game: ConquestState): string {
  if (isPoliticsEntry(entry)) return politicsLogText(t, entry, game);
  if (isLocalEntry(entry))
    return t(`conquest.log.${localNews(entry)}`, {
      turn: entry.turn,
      province: provinceName(entry.province),
    });
  switch (entry.kind) {
    case 'election':
    case 'reelection':
      return electionText(t, entry);
    case 'battle':
      return t(`conquest.log.battle${outcome(entry)}`, {
        turn: entry.turn,
        force: t(`conquest.force.${entry.attacker}`),
        from: provinceName(entry.from),
        to: provinceName(entry.to),
      });
    case 'event':
      return t('conquest.log.event', {
        turn: entry.turn,
        title: t(`conquest.card.${entry.cardId}.title`, cardPlaces(t, entry.province)),
      });
    case 'ousted':
      return t('conquest.log.ousted', {
        turn: entry.turn,
        headline: t(`gameover.${entry.reason}.headline`),
      });
    case 'law':
      return lawNewsText(t, entry);
    case 'measure':
    case 'bill':
      return t(`conquest.log.${entry.kind}`, {
        turn: entry.turn,
        measure: t(`conquest.measure.${entry.measure}`),
      });
    case 'economy':
      return t(`conquest.log.economy.${entry.shock}`, { turn: entry.turn });
    case 'capital':
      return t(`conquest.log.capital.${entry.move}`, { turn: entry.turn });
    case 'crisis':
      return t(`conquest.log.crisis.${entry.stage}`, { turn: entry.turn });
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
              {isLifeEntry(entry) ? lifeLogText(t, entry) : describe(t, entry, game)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="conquest-muted">{t('conquest.log.empty')}</p>
      )}
    </section>
  );
}
