import { useTranslation } from 'react-i18next';
import { MAX_STAGE, flashpointCard } from '@republica/game-engine';
import type { ConquestLogEntry, ConquestState, Flashpoint } from '@republica/game-engine';
import { EventIllustration } from '../../../../components/illustrations/EventIllustration.js';
import { currentLocale } from '../../../../lib/locale.js';
import { chronicleText } from '../../chronicle.js';
import { worldCardScene } from '../worldCardScenes.js';
import { headlineText } from '../worldNews.js';
import { homeNews, openTroubles, settledNews } from './frontPage.js';
import './paper.css';

/** How bad it got, in words and in steps. */
function Severity({ stage }: { stage: number }) {
  const { t } = useTranslation();
  return (
    <p className="paper-stage" data-stage={stage}>
      <span aria-hidden="true">
        {Array.from({ length: MAX_STAGE }, (_, step) => (
          <i key={step} data-on={step < stage} />
        ))}
      </span>
      {t(`conquest.world.paper.stage.${stage}`)}
    </p>
  );
}

function Trouble({ game, trouble, isLead }: { game: ConquestState; trouble: Flashpoint; isLead?: boolean }) {
  const { t } = useTranslation();
  const { kind, stage, since, real } = trouble;
  const { scene, category } = worldCardScene(flashpointCard(kind, false));
  const Heading = isLead ? 'h3' : 'h4';
  return (
    <article className="paper-story" data-lead={isLead}>
      {isLead && (
        <div className="paper-picture">
          <EventIllustration eventCategory={category} scene={scene} />
        </div>
      )}
      <div>
        <Heading>{headlineText(t, trouble)}</Heading>
        <p>{t(`conquest.world.flashEffect.${kind}`)}</p>
        <Severity stage={stage} />
        <p className="paper-since">{t('conquest.world.paper.since', { count: game.turn - since })}</p>
        {real && <p className="paper-since">{t('conquest.world.paper.real')}</p>}
      </div>
    </article>
  );
}

function NewsList({ game, entries }: { game: ConquestState; entries: ConquestLogEntry[] }) {
  const { t } = useTranslation();
  return (
    <ul className="paper-list">
      {entries.map((entry, index) => (
        <li key={index}>{chronicleText(t, entry, game)}</li>
      ))}
    </ul>
  );
}

/** Where the topics of the game come from, and where the truth ends. */
function Source({ day }: { day: string }) {
  const { t } = useTranslation();
  const date = new Intl.DateTimeFormat(currentLocale(), { dateStyle: 'long' }).format(
    new Date(`${day}T12:00:00`),
  );
  return (
    <p className="paper-source">
      {t('conquest.world.paper.source', { date })}
      <a href="https://www.gdeltproject.org/" target="_blank" rel="noreferrer">
        {t('conquest.world.paper.gdelt')}
      </a>
    </p>
  );
}

/** The newspaper of the turn: what goes on abroad, what it does here and the news of the country. */
export function PaperPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [lead, ...others] = openTroubles(game);
  const settled = settledNews(game);
  const home = homeNews(game);
  const today = game.world?.today;
  return (
    <div className="paper-panel">
      <p className="paper-mast">
        <strong>La Llama</strong>
        <span>{t('conquest.world.paper.issue', { turn: game.turn })}</span>
      </p>
      <section aria-labelledby="paper-world" className="paper-world">
        <h3 id="paper-world" className="sr-only">
          {t('conquest.world.paper.world')}
        </h3>
        {lead ? (
          <>
            <Trouble game={game} trouble={lead} isLead />
            {others.map((trouble) => (
              <Trouble key={trouble.kind} game={game} trouble={trouble} />
            ))}
          </>
        ) : (
          <p className="paper-quiet">{t('conquest.world.paper.quiet')}</p>
        )}
      </section>
      <section aria-labelledby="paper-home">
        <h3 id="paper-home">{t('conquest.world.paper.home')}</h3>
        {home.length ? (
          <NewsList game={game} entries={home} />
        ) : (
          <p className="paper-quiet">{t('conquest.world.paper.noHome')}</p>
        )}
        {settled.length > 0 && (
          <>
            <h4>{t('conquest.world.paper.settled')}</h4>
            <NewsList game={game} entries={settled} />
          </>
        )}
      </section>
      {today && <Source day={today.day} />}
    </div>
  );
}

export default PaperPanel;
