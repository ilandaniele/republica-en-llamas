import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';
import { PaywallModal } from '../../../components/PaywallModal.js';

/** The AI as seen by somebody without the full game: what it does and the way to get it. */
export function AiLocked({ label, triggerPoint }: { label: string; triggerPoint: string }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" className="ai-open" onClick={() => setIsOpen(true)}>
        <Icon name="lock" />
        <span>
          {label}
          <small>{t('conquest.ai.lockedHint')}</small>
        </span>
      </button>
      {isOpen &&
        createPortal(
          <div role="presentation" onKeyDown={(event) => event.stopPropagation()}>
            <PaywallModal
              entitlement="full_access"
              triggerPoint={triggerPoint}
              onClose={() => setIsOpen(false)}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
