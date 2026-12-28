import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ONLINE_PATH, PLAY_PATH } from '../lib/paths.js';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'route.home',
  '/debate': 'route.debate',
  '/president': 'route.president',
  '/game': 'route.game',
  '/gameover': 'route.gameOver',
  '/leaderboard': 'route.leaderboard',
  '/history': 'route.history',
  '/auth': 'route.account',
  '/register': 'route.register',
  '/login': 'route.login',
  '/reset-password': 'route.resetPassword',
  '/profile': 'route.profile',
  '/terminos': 'route.terms',
  [PLAY_PATH]: 'conquest.title',
  [ONLINE_PATH]: 'conquest.online.title',
};

function focusPageHeading() {
  const isInsideDialog = document.activeElement?.closest('[aria-modal="true"]');
  if (isInsideDialog) return;
  const target = document.querySelector<HTMLElement>('h1, main');
  if (!target) return;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export function RouteFocus() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const titleKey = ROUTE_TITLES[pathname];
    const appName = t('app.title');
    document.title = titleKey ? `${t(titleKey)} · ${appName}` : appName;
  }, [pathname, t]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const frame = requestAnimationFrame(focusPageHeading);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
