import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth.js';
import { useLogout } from '../hooks/useLogout.js';
import { useGameStore } from '../stores/gameStore.js';
import { prefetchOnIntent } from '../app/routes.js';
import { formatNumber } from '../lib/locale.js';

export function UserMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { logout, hasFailed } = useLogout();
  const personalBest = useGameStore((s) => s.personalBest);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !ref.current?.contains(document.activeElement)) return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (!user) {
    return (
      <div className="account-menu flex items-center gap-2">
        <button onClick={() => navigate('/login')} {...prefetchOnIntent('login')} className="account-link">
          {t('auth.login')}
        </button>
        <button
          onClick={() => navigate('/register')}
          {...prefetchOnIntent('register')}
          className="account-link account-create"
        >
          {t('auth.createAccount')}
        </button>
      </div>
    );
  }

  const displayName = user.name || user.email.split('@')[0] || '?';

  return (
    <div className="account-menu relative" ref={ref}>
      <button
        ref={toggleRef}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="account-link flex items-center gap-2"
      >
        {personalBest && <span className="text-gold-400">{formatNumber(personalBest.score)}</span>}
        <span>{displayName}</span>
        <span className="text-smoke-400" aria-hidden="true">
          {open ? '▴' : '▾'}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-lg border border-navy-600 bg-navy-800 py-1 shadow-xl">
          <button
            onClick={() => {
              setOpen(false);
              navigate('/profile');
            }}
            {...prefetchOnIntent('profile')}
            className="min-h-[44px] w-full px-4 py-2 text-left text-smoke-200 transition-colors hover:bg-navy-700"
          >
            {t('menu.profile')}
          </button>
          <button
            onClick={() => {
              setOpen(false);
              navigate('/history');
            }}
            {...prefetchOnIntent('history')}
            className="min-h-[44px] w-full px-4 py-2 text-left text-smoke-200 transition-colors hover:bg-navy-700"
          >
            {t('menu.runs')}
          </button>
          <div className="my-1 border-t border-navy-600" />
          <button
            onClick={() => void logout().then((isOut) => isOut && setOpen(false))}
            className="min-h-[44px] w-full px-4 py-2 text-left text-sm text-crimson-400 transition-colors hover:bg-navy-700"
          >
            {t('auth.logout')}
          </button>
          {hasFailed && (
            <p role="alert" className="px-4 pb-2 text-sm text-crimson-300">
              {t('auth.logoutFailed')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
