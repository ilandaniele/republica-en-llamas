import { lazy } from 'react';
import { loadGameTexts } from '../lib/i18n.js';
import { whenIdle } from '../lib/whenIdle.js';

/** A screen that speaks of the game waits for its texts too. */
const withGameTexts =
  <Screen>(load: () => Promise<Screen>) =>
  async () => {
    const [screen] = await Promise.all([load(), loadGameTexts()]);
    return screen;
  };

// Single source for route chunks, so React.lazy and prefetching share one import() per screen.
export const routeLoaders = {
  home: () => import('../features/home/HomeScreen.js'),
  game: withGameTexts(() => import('../features/game/GameScreen.js')),
  crisis: withGameTexts(() => import('../features/game/CrisisScreen.js')),
  debatePractice: withGameTexts(() => import('../features/game/debate/DebatePracticeScreen.js')),
  gameOver: withGameTexts(() => import('../features/game-over/GameOverScreen.js')),
  leaderboard: withGameTexts(() => import('../features/leaderboard/LeaderboardScreen.js')),
  history: withGameTexts(() => import('../features/history/HistoryScreen.js')),
  presidentSelect: () => import('../features/president-select/PresidentSelectScreen.js'),
  auth: () => import('../features/auth/AuthScreen.js'),
  register: () => import('../features/auth/RegisterScreen.js'),
  login: () => import('../features/auth/LoginScreen.js'),
  passwordReset: () => import('../features/auth/PasswordResetScreen.js'),
  profile: () => import('../features/auth/ProfileScreen.js'),
  conquest: withGameTexts(() => import('../features/conquest/ConquestScreen.js')),
  conquestOnline: withGameTexts(() => import('../features/conquest/online/OnlineScreen.js')),
  terms: () => import('../features/legal/TermsScreen.js'),
};

export type RouteName = keyof typeof routeLoaders;

export const screens = {
  HomeScreen: lazy(routeLoaders.home),
  GameScreen: lazy(routeLoaders.game),
  CrisisScreen: lazy(routeLoaders.crisis),
  DebatePracticeScreen: lazy(routeLoaders.debatePractice),
  GameOverScreen: lazy(routeLoaders.gameOver),
  LeaderboardScreen: lazy(routeLoaders.leaderboard),
  HistoryScreen: lazy(routeLoaders.history),
  PresidentSelectScreen: lazy(routeLoaders.presidentSelect),
  AuthScreen: lazy(routeLoaders.auth),
  RegisterScreen: lazy(routeLoaders.register),
  LoginScreen: lazy(routeLoaders.login),
  PasswordResetScreen: lazy(routeLoaders.passwordReset),
  ProfileScreen: lazy(routeLoaders.profile),
  ConquestScreen: lazy(routeLoaders.conquest),
  ConquestOnlineScreen: lazy(routeLoaders.conquestOnline),
  TermsScreen: lazy(routeLoaders.terms),
};

export function prefetchRoute(name: RouteName) {
  void routeLoaders[name]().catch(() => {});
}

// Spread on a navigation control so its screen chunk loads on hover or focus, before the click.
export function prefetchOnIntent(name: RouteName) {
  const prefetch = () => prefetchRoute(name);
  return { onMouseEnter: prefetch, onFocus: prefetch };
}

export function prefetchRoutesWhenIdle(names: RouteName[]) {
  return whenIdle(() => names.forEach(prefetchRoute));
}
