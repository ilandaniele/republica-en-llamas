import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { electionPoll, voteWeight } from '@republica/game-engine';
import type { ConquestBallot, ConquestState, Contender } from '@republica/game-engine';
import { Modal } from '../../../components/Modal.js';
import { useConquestStore } from '../conquestStore.js';
import { partyName } from '../labels.js';
import type { Translate } from '../labels.js';
import { partyColor } from '../palette.js';

function relation(t: Translate, game: ConquestState, { party, isPlayer }: Contender): string | null {
  if (isPlayer) return t('conquest.vote.you');
  if (party === game.player.party) return t('conquest.vote.yourParty');
  return game.player.allies.includes(party) ? t('conquest.vote.ally') : null;
}

interface BallotOptionProps {
  checked: boolean;
  onPick: () => void;
  color?: string;
  title: string;
  detail: string;
}

function BallotOption({ checked, onPick, color, title, detail }: BallotOptionProps) {
  return (
    <label className="conquest-ballot">
      <input type="radio" name="conquest-ballot" checked={checked} onChange={onPick} />
      <span
        className="conquest-ballot-stripe"
        data-blank={!color}
        style={color ? { background: color } : undefined}
        aria-hidden="true"
      />
      <strong>{title}</strong>
      <small>{detail}</small>
    </label>
  );
}

/** The voting booth: choose a president or vote blank; casting the vote closes the turn. */
export function BallotDialog({ game, onClose }: { game: ConquestState; onClose: () => void }) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
  const endTurn = useConquestStore((s) => s.endTurn);
  const [ballot, setBallot] = useState<ConquestBallot | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ballot) return;
    act({ type: 'cast_vote', ballot });
    onClose();
    endTurn();
  };

  return (
    <div className="conquest-backdrop">
      <Modal className="conquest-dialog" aria-labelledby="conquest-vote-title" onEscape={onClose}>
        <h2 id="conquest-vote-title" className="conquest-dialog-title">
          {t('conquest.vote.title')}
        </h2>
        <p className="conquest-muted">{t('conquest.vote.hint', { points: voteWeight(game).toFixed(1) })}</p>
        <form onSubmit={submit}>
          <fieldset className="conquest-ballots">
            <legend className="sr-only">{t('conquest.vote.pick')}</legend>
            {electionPoll(game).contenders.map((contender) => (
              <BallotOption
                key={contender.party}
                checked={ballot === contender.party}
                onPick={() => setBallot(contender.party)}
                color={partyColor(contender.party, game)}
                title={contender.name}
                detail={[partyName(t, contender.party, game), relation(t, game, contender)]
                  .filter(Boolean)
                  .join(' · ')}
              />
            ))}
            <BallotOption
              checked={ballot === 'blank'}
              onPick={() => setBallot('blank')}
              title={t('conquest.vote.blank')}
              detail={t('conquest.vote.blankHint')}
            />
          </fieldset>
          <p className="conquest-muted">{t('conquest.vote.secret')}</p>
          <div className="conquest-dialog-actions">
            <button type="button" className="conquest-button" onClick={onClose}>
              {t('conquest.partyDialog.cancel')}
            </button>
            <button type="submit" className="conquest-button" data-tone="primary" disabled={!ballot}>
              {t('conquest.vote.confirm')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
