import { useTranslation } from 'react-i18next';
import { OFFICE_LADDER, lifeHistory } from '@republica/game-engine';
import type { ConquestOffice, ConquestState } from '@republica/game-engine';
import { officeName, provinceName } from '../labels.js';

/** The first time each office was won, in order. */
function officesWon({ log }: ConquestState): { office: ConquestOffice; turn: number }[] {
  return OFFICE_LADDER.flatMap((office) => {
    const won = log.find((entry) => entry.kind === 'election' && entry.won && entry.office === office);
    return won ? [{ office, turn: won.turn }] : [];
  });
}

/** The trades the player lived from: how long, and how far they got. */
export function LifeChapters({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <ol className="conquest-life">
      {lifeHistory(game).map(({ trade, from, to, rank, isCurrent }) => (
        <li key={from}>
          <strong>{t(`conquest.path.${trade}`)}</strong>
          <span className="conquest-muted">
            {t('conquest.life.turns', { from, to: isCurrent && !game.isOver ? t('conquest.life.now') : to })}
            {' · '}
            {t('conquest.life.rank', { rank })}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The player's life as a short biography for the end of the game. */
export function Biography({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { life, player, scenarioId } = game;
  if (!life) return null;
  const wonOffices = officesWon(game);
  const startedAsPresident = !!scenarioId && !!game.presidency && game.presidency.since === 1;
  return (
    <section className="conquest-biography" aria-labelledby="conquest-biography-title">
      <h3 id="conquest-biography-title" className="conquest-panel-heading">
        {t('conquest.life.biography', { name: player.name })}
      </h3>
      <p className="conquest-muted">
        {startedAsPresident
          ? t('conquest.life.bornPresident')
          : t('conquest.life.born', { province: provinceName(player.home) })}
        {!life.chapters.length && ` ${t('conquest.life.noTrade')}`}
      </p>
      <LifeChapters game={game} />
      {wonOffices.map(({ office, turn }) => (
        <p key={office} className="conquest-muted">
          {t('conquest.life.office', { turn, office: officeName(t, office) })}
        </p>
      ))}
      {life.convicted && <p className="conquest-muted">{t('conquest.life.record')}</p>}
    </section>
  );
}
