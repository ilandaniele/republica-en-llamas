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
import { NationFacts } from './NationFacts.js';
import { NationMark } from './NationMark.js';
import type { Standing } from './standings.js';
import { Treaties } from './Treaties.js';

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

function WarScore({ score }: { score: number }) {
  const { t } = useTranslation();
  const label = t('conquest.world.nations.war');
  const name = score ? t(`conquest.world.nations.${score < 0 ? 'losing' : 'winning'}`) : label;
  return <CentredBar icon="swords" name={name} label={label} value={score} />;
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
  const { id, name, mark, relation, tension, treaties } = standing;
  const isPresident = holdsPresidency(game);
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const war = game.world!.wars.find(({ nation }) => nation === id);

  useEffect(() => {
    sheet.current!.scrollTop = 0;
    heading.current!.focus({ preventScroll: true });
  }, [id]);

  return (
    <article ref={sheet} className="nations-sheet" aria-labelledby="nations-sheet-title">
      <header className="nations-sheet-title">
        <button
          type="button"
          className="nations-back"
          aria-label={t('conquest.world.nations.back')}
          onClick={onBack}
        >
          <Icon name="chevronLeft" />
        </button>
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
      </header>
      <div className="nations-gauges">
        {war && <WarScore score={war.score} />}
        <CentredBar
          icon="handshake"
          name={t('conquest.world.nations.relationShort')}
          label={t('conquest.world.nations.relation')}
          value={relation}
        />
        <EscalationLadder tension={tension} />
      </div>
      {isPresident ? (
        <DiplomacyMoves key={id} game={game} nation={id} name={name} />
      ) : (
        <>
          <p className="nations-note">{t('conquest.world.nations.onlyPresident')}</p>
          <Treaties signed={treaties} />
        </>
      )}
      <TreatyVote game={game} nation={id} />
      <NationFacts {...standing} />
      <ArmyFacts nation={id} />
      {isPresident && <LaunchOrder game={game} nation={id} name={name} />}
    </article>
  );
}
