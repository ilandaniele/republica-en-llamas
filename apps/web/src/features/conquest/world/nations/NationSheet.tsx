import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { holdsPresidency } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { LaunchOrder } from '../atom/LaunchOrder.js';
import { ArmyFacts } from './ArmyFacts.js';
import { CentredBar } from './CentredBar.js';
import { DiplomacyMoves } from './DiplomacyMoves.js';
import { EscalationLadder } from './EscalationLadder.js';
import { mainFaith } from './mainFaith.js';
import { NationMark } from './NationMark.js';
import type { Standing } from './standings.js';

/** How Congress voted the treaty the player has just sent. */
function TreatyVote({ game, nation }: { game: ConquestState; nation: string }) {
  const { t } = useTranslation();
  const { vote } = game.world!;
  const isFresh = vote?.nation === nation && vote.turn === game.turn;
  return (
    <p className="nations-vote" role="status">
      {isFresh &&
        t(`conquest.world.nations.${vote.passed ? 'votePassed' : 'voteFailed'}`, {
          yes: vote.yes,
          no: vote.no,
        })}
    </p>
  );
}

/** One country: how things stand with it and what the president can do. */
export function NationSheet({
  game,
  standing,
  onBack,
}: {
  game: ConquestState;
  standing: Standing;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const { id, name, mark, relation, tension, treaties, isArmed, isLost } = standing;
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const war = game.world!.wars.find(({ nation }) => nation === id);

  useEffect(() => {
    sheet.current!.scrollTop = 0;
    heading.current!.focus({ preventScroll: true });
  }, [id]);

  return (
    <article ref={sheet} className="nations-sheet" aria-labelledby="nations-sheet-title">
      <header>
        <button type="button" className="nations-back" onClick={onBack}>
          <Icon name="chevronLeft" />
          {t('conquest.world.nations.back')}
        </button>
        <div className="nations-sheet-title">
          <h3 ref={heading} id="nations-sheet-title" tabIndex={-1}>
            {name}
          </h3>
          {mark !== 'neutral' && (
            <p>
              <NationMark kind={mark} />
              {war
                ? t('conquest.world.nations.warSince', { turn: war.since })
                : t(`conquest.world.nations.mark.${mark}`)}
            </p>
          )}
        </div>
      </header>

      {war && (
        <CentredBar
          label={t('conquest.world.nations.war')}
          value={war.score}
          low={t('conquest.world.nations.losing')}
          high={t('conquest.world.nations.winning')}
        />
      )}
      <CentredBar
        label={t('conquest.world.nations.relation')}
        value={relation}
        low={t('conquest.world.nations.hostile')}
        high={t('conquest.world.nations.ally')}
      />
      <EscalationLadder tension={tension} />
      <dl className="nations-facts">
        <div>
          <dt>{t('conquest.world.nations.treaties')}</dt>
          <dd>
            {treaties.map((treaty) => t(`conquest.world.treaty.${treaty}`)).join(', ') ||
              t('conquest.world.nations.noTreaties')}
          </dd>
        </div>
        <div>
          <dt>{t('conquest.world.nations.faith')}</dt>
          <dd>{t(`conquest.world.faith.${mainFaith(id)}`)}</dd>
        </div>
        <div>
          <dt>{t('conquest.atom.bombFact')}</dt>
          <dd>{t(`conquest.atom.${isArmed ? 'hasBomb' : 'noBomb'}`)}</dd>
        </div>
        {isLost && (
          <div>
            <dt>{t('conquest.atom.capital')}</dt>
            <dd>{t('conquest.atom.capitalGone')}</dd>
          </div>
        )}
      </dl>
      <ArmyFacts nation={id} />
      <TreatyVote game={game} nation={id} />
      {holdsPresidency(game) ? (
        <section>
          <h4>{t('conquest.world.nations.moves')}</h4>
          <DiplomacyMoves game={game} nation={id} name={name} tension={tension} />
          <LaunchOrder game={game} nation={id} name={name} />
        </section>
      ) : (
        <p className="nations-note">{t('conquest.world.nations.onlyPresident')}</p>
      )}
    </article>
  );
}
