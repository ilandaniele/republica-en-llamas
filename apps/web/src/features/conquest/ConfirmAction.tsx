import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  label: string;
  /** What is lost, asked before doing it. */
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Two-step action: the first press asks, the second does it. */
export function ConfirmAction({ label, question, confirmLabel, onConfirm }: Props) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" className="conquest-link" onClick={() => setConfirming(true)}>
        {label}
      </button>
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
