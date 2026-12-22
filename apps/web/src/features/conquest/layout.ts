import { useSyncExternalStore } from 'react';

const SIDE_PANEL_QUERY = '(min-width: 1024px)';

/** Wide screens show the province next to the map; on phones it covers the lower half. */
export function isSidePanelLayout(): boolean {
  return typeof window.matchMedia !== 'function' || window.matchMedia(SIDE_PANEL_QUERY).matches;
}

function watchSidePanel(onChange: () => void): () => void {
  const query = window.matchMedia?.(SIDE_PANEL_QUERY);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

const hasSidePanel = () => Boolean(window.matchMedia?.(SIDE_PANEL_QUERY).matches);

/** Follows the window: whether there is room beside the map for the turn's card. */
export const useSidePanelLayout = () => useSyncExternalStore(watchSidePanel, hasSidePanel);
