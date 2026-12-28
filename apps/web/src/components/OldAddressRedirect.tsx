import { Navigate, useLocation } from 'react-router';
import { OLD_PLAY_PATH, PLAY_PATH } from '../lib/paths.js';

export function OldAddressRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={{ pathname: pathname.replace(OLD_PLAY_PATH, PLAY_PATH), search }} replace />;
}
