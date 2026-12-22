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
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="pixel-border w-full max-w-sm bg-navy-800 p-6"
          >
            <h3
              id={titleId}
              style={{
                fontFamily: 'var(--font-readable)',
                fontSize: '14px',
                color: 'var(--smoke-100)',
                marginBottom: '12px',
              }}
            >
              {t('profile.logoutConfirm')}
            </h3>
            <p className="mb-6 font-mono text-xs text-smoke-400">{t('profile.logoutBody')}</p>
            <div className="flex gap-3">
              <button
                onClick={onConfirm}
                className="pixel-border-crisis flex-1 px-4 py-2 text-smoke-100 transition-colors"
                style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
              >
                {t('auth.logout')}
              </button>
              <button
                ref={cancelRef}
                onClick={onCancel}
                className="pixel-border flex-1 bg-navy-700 px-4 py-2 text-smoke-300 transition-colors hover:bg-navy-600"
                style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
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
