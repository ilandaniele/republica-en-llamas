import { useTranslation } from 'react-i18next';
import type { ConquestSave } from '@republica/game-engine';
import { Modal } from '../../../components/Modal.js';
import { officeName } from '../labels.js';
import { resolveSaveConflict } from './cloudSync.js';
import type { SaveConflict } from './cloudSync.js';

interface SaveOptionProps {
  title: string;
  save: ConquestSave;
  savedAt?: string;
  onChoose: () => void;
}

function SaveOption({ title, save, savedAt, onChoose }: SaveOptionProps) {
  const { t, i18n } = useTranslation();
  const { player, turn, score } = save.game;
  return (
    <button type="button" className="conquest-choice" onClick={onChoose}>
      <strong>{title}</strong>
      <span className="tabular-nums">
        {t('conquest.conflict.summary', {
          name: player.name,
          turn,
          score,
          office: officeName(t, player.office),
        })}
      </span>
      {savedAt && (
        <span className="conquest-muted">
          {t('conquest.conflict.savedAt', {
            date: new Date(savedAt).toLocaleString(i18n.language, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }),
          })}
        </span>
      )}
    </button>
  );
}

/** Two different games, one save: the player decides which one goes on. */
export function SaveConflictDialog({ conflict }: { conflict: SaveConflict }) {
  const { t } = useTranslation();
  const { local, cloud } = conflict;
  return (
    <div className="conquest-screen conquest-backdrop conquest-conflict">
      <Modal
        className="conquest-dialog"
        aria-labelledby="conquest-conflict-title"
        aria-describedby="conquest-conflict-body"
      >
        <h2 id="conquest-conflict-title" className="conquest-dialog-title">
          {t('conquest.conflict.title')}
        </h2>
        <p id="conquest-conflict-body">{t('conquest.conflict.body')}</p>
        <div className="conquest-event-choices">
          <SaveOption
            title={t('conquest.conflict.local')}
            save={local}
            onChoose={() => resolveSaveConflict('local')}
          />
          <SaveOption
            title={t('conquest.conflict.cloud')}
            save={cloud.save}
            savedAt={cloud.updatedAt}
            onChoose={() => resolveSaveConflict('cloud')}
          />
        </div>
      </Modal>
    </div>
  );
}
