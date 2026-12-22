import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  REVOLUTION_POINTS,
  cellsReady,
  civilWarStrongholds,
  rebelBase,
  risingChance,
  risingFighters,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { RisingEdges } from './RisingEdges.js';
import { useConquestPlay } from './conquestPlay.js';
import { provinceName } from './labels.js';

/** The first battle of the cells: its odds, and what the player loses with it. */
function RisingStakes({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const base = rebelBase(game);
  const fallback = civilWarStrongholds(game).filter((id) => id !== base).length;
  if (civilWarStrongholds(game).includes(base)) return <p>{t('conquest.uprising.joins')}</p>;
  return (
    <>
      <p>
        <strong>{t('conquest.uprising.chance', { chance: Math.round(risingChance(game) * 100) })}</strong>{' '}
        {t('conquest.uprising.sides', {
          fighters: risingFighters(game),
          troops: game.provinces[base]!.troops,
        })}
      </p>
      <RisingEdges game={game} />
      <p>
        <strong>
          {fallback
            ? t('conquest.uprising.loseBattle', { count: fallback })
            : t('conquest.uprising.loseGame', { score: game.score })}
        </strong>
      </p>
    </>
  );
}

/**
 * Starts the civil war, with the player's cells at any time or with the party's provinces once the
 * country is at war. The first press only opens a step that says the odds and the price.
 */
export function CivilWarAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { errorOf } = useConquestPlay();
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const close = () => {
    setConfirming(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!confirming) return;
    cancel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming]);

  const { party, status, office } = game.player;
  const ready = cellsReady(game);
  if (!party || status !== 'active' || office === 'presidente' || !(game.warMode || ready)) return null;
  const strongholds = civilWarStrongholds(game).length;
  const label = ready
    ? t('conquest.uprising.declare', { province: provinceName(rebelBase(game)) })
    : t('conquest.action.civilWar', { count: strongholds });
  if (errorOf(game, { type: 'civil_war' })) {
    return (
      <ActionButton game={game} action={{ type: 'civil_war' }} tone="war">
        {label}
      </ActionButton>
    );
  }
  return (
    <div className="conquest-action">
      <button
        ref={trigger}
        type="button"
        className="conquest-button"
        data-tone="war"
        aria-expanded={confirming}
        onClick={() => setConfirming((open) => !open)}
      >
        {label}
      </button>
      {confirming && (
        <div className="conquest-confirm" role="group" aria-labelledby={titleId}>
          <h3 id={titleId} className="conquest-panel-heading">
            {t('conquest.uprising.confirmTitle')}
          </h3>
          {ready && <RisingStakes game={game} />}
          {!ready && <p>{t('conquest.uprising.loseWar')}</p>}
          <p className="conquest-muted">{t('conquest.uprising.warPrice', { points: REVOLUTION_POINTS })}</p>
          <button ref={cancel} type="button" className="conquest-button" onClick={close}>
            {t('conquest.uprising.cancel')}
          </button>
          <ActionButton game={game} action={{ type: 'civil_war' }} tone="war">
            {t('conquest.uprising.confirm')}
          </ActionButton>
        </div>
      )}
    </div>
  );
}
