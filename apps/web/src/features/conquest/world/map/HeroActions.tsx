import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { isInside, provinceOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../../ActionButton.js';
import { CareerSteps } from '../../CareerSteps.js';
import { MoneyActions } from '../../MoneyActions.js';
import { SpentActions } from '../../OutcomeNotice.js';
import { WorkAction } from '../../WorkAction.js';
import { provinceName } from '../../labels.js';
import { TradePicker } from '../../trades/TradePicker.js';
import { VoterActions } from '../../voter/VoterActions.js';
import { ActsHere } from './ActsHere.js';

function JobFinder({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="conquest-button"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      >
        <span>
          {t('conquest.world.ui.pickJob')}
          <small>{t('conquest.world.ui.pickJobHint')}</small>
        </span>
      </button>
      {isOpen && <TradePicker game={game} onDone={() => setOpen(false)} />}
    </>
  );
}

function Militate({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const province = provinceOf(game.world!.hero.cell);
  if (!game.player.party || !province) return null;
  return (
    <ActionButton game={game} action={{ type: 'militate', province }}>
      {t('conquest.world.ui.militateIn', { place: provinceName(province) })}
      <small>{t('conquest.world.ui.militateHint')}</small>
    </ActionButton>
  );
}

/** What a free citizen can do anywhere: work, politics and money. */
function CitizenActions({ game, children }: { game: ConquestState; children: ReactNode }) {
  const { path, office } = game.player;
  const isFree = game.player.status === 'active' && !game.world!.outlaw && !isInside(game);
  if (!isFree) return children;
  return (
    <>
      {path !== 'none' && <WorkAction game={game} />}
      {path === 'none' && office === 'civilian' && <JobFinder game={game} />}
      {children}
      {game.household ? (
        <VoterActions game={game} />
      ) : (
        <>
          <Militate game={game} />
          <CareerSteps game={game} />
          <MoneyActions game={game} />
        </>
      )}
    </>
  );
}

/** Everything the player can spend an action on by themselves, in one list. */
export function HeroActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { actionPoints } = game;
  return (
    <section className="hero-actions" aria-labelledby="hero-actions-title">
      <h3 id="hero-actions-title">{t('conquest.world.ui.whatToDo')}</h3>
      {actionPoints > 0 ? (
        <>
          <p>{t('conquest.world.ui.actionsLeft', { count: actionPoints })}</p>
          <div className="hero-actions-list">
            <CitizenActions game={game}>
              <ActsHere game={game} />
            </CitizenActions>
          </div>
        </>
      ) : (
        <SpentActions actionPoints={actionPoints} />
      )}
    </section>
  );
}
