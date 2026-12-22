import { useLocation, useNavigate } from 'react-router';
import type { Difficulty } from '@republica/game-engine';
import { routeAfterSignIn } from '../../stores/startRun.js';

export interface AuthRouteState {
  difficulty?: Difficulty;
  keepRun?: boolean;
}

// Login and register continue the account's game, start a new one or, with keepRun, return a guest to their finished run.
// The server moves the guest's run ticket to the account when the anonymous session is linked.
export function useAuthDestination() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as AuthRouteState | null) ?? {};

  const continueAfterAuth = async (userId: string) => {
    if (routeState.keepRun) {
      navigate('/gameover');
      return;
    }
    navigate(await routeAfterSignIn(userId, routeState.difficulty ?? 'normal'));
  };

  return { routeState, continueAfterAuth };
}
