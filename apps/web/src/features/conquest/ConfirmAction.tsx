import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  label: string;
  /** What it does, said before pressing it. */
  hint?: string;
  /** What is lost, asked before doing it. */
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Two-step action: the first press asks, the second does it. */
export function ConfirmAction({ label, hint, question, confirmLabel, onConfirm }: Props) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <div className="conquest-leave">
        <button type="button" className="conquest-button" onClick={() => setConfirming(true)}>
          {label}
        </button>
        {hint && <p className="conquest-muted">{hint}</p>}
      </div>
    );
  }
  return (
    <div className="conquest-abandon" role="group" aria-label={question}>
      <span>{question}</span>
      <button type="button" className="conquest-link" onClick={() => setConfirming(false)}>
        {t('conquest.partyDialog.cancel')}
      </button>
      <button type="button" className="conquest-link conquest-link-danger" onClick={onConfirm}>
        {confirmLabel}
      </button>
    </div>
  );
}
