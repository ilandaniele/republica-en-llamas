import { useSyncExternalStore } from 'react';

const SIDE_PANEL_QUERY = '(min-width: 1024px)';
/** The same limits as shell.css: under them the map fills a phone and everything else opens over it. */
const DESK_QUERY = '(min-width: 1024px) and (min-height: 640px)';

const queryOf = (query: string) =>
  typeof window.matchMedia === 'function' ? window.matchMedia(query) : undefined;

/** Wide screens show the province next to the map; on phones it covers the lower half. */
export const isSidePanelLayout = (): boolean => queryOf(SIDE_PANEL_QUERY)?.matches ?? true;

const isDesk = (): boolean => queryOf(DESK_QUERY)?.matches ?? true;

function onDeskChange(notify: () => void) {
  const query = queryOf(DESK_QUERY);
  query?.addEventListener?.('change', notify);
  return () => query?.removeEventListener?.('change', notify);
}

/** A mouse has a second button for orders; a finger gives them with a plain tap. */
export const hasMouse = (): boolean => queryOf('(hover: hover) and (pointer: fine)')?.matches ?? true;

/** Whether there is room to lay the panels around the map; it follows the window as it changes. */
export const useIsDesk = (): boolean => useSyncExternalStore(onDeskChange, isDesk);
