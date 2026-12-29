import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { ActionButton } from '../../ActionButton.js';
import { PathPanel } from '../../PathPanel.js';
import { TradePicker } from '../../trades/TradePicker.js';
import { WorkAction } from '../../WorkAction.js';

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
        <Icon name="search" />
        <span>
          <strong>{t('conquest.world.ui.pickJob')}</strong>
          <small>{t('conquest.world.ui.pickJobHint')}</small>
        </span>
      </button>
      {isOpen && <TradePicker game={game} onDone={() => setOpen(false)} />}
    </>
  );
}

/** Earning a living: the player's trade, the way to get one and asking for money. */
export function WorkActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { path, office } = game.player;
  const isJobless = path === 'none' && office === 'civilian';
  return (
    <>
      {path !== 'none' && <WorkAction game={game} />}
      {isJobless && <JobFinder game={game} />}
      <ActionButton game={game} action={{ type: 'fundraise' }} icon="coins">
        <strong>{t(game.household ? 'conquest.voter.oddJob' : 'conquest.action.fundraise')}</strong>
        <small>{t('conquest.world.ui.fundraiseHint')}</small>
      </ActionButton>
      {!isJobless && <PathPanel game={game} />}
    </>
  );
}
