import { useId, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Modal } from '../../../components/Modal.js';

interface LogoutModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function LogoutModal({ open, onConfirm, onCancel }: LogoutModalProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <AnimatePresence>
      {open && (
        <Modal
          aria-labelledby={titleId}
          onEscape={onCancel}
          initialFocusRef={cancelRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/90 p-6"
        >
          <m.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-md rounded-2xl bg-navy-800 p-6 shadow-2xl sm:p-8"
          >
            <h2 id={titleId} className="mb-3 text-[28px] leading-tight text-smoke-100">
              {t('profile.logoutConfirm')}
            </h2>
            <p className="mb-6 text-base text-smoke-300">{t('profile.logoutBody')}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" className="play-button" onClick={onConfirm}>
                {t('auth.logout')}
              </button>
              <button
                ref={cancelRef}
                type="button"
                className="play-button"
                data-tone="secondary"
                onClick={onCancel}
              >
                {t('common.cancel')}
              </button>
            </div>
          </m.div>
        </Modal>
      )}
    </AnimatePresence>
  );
}
