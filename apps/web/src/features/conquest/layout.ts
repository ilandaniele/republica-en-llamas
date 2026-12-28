const SIDE_PANEL_QUERY = '(min-width: 1024px)';

/** Wide screens show the province next to the map; on phones it covers the lower half. */
export function isSidePanelLayout(): boolean {
  return typeof window.matchMedia !== 'function' || window.matchMedia(SIDE_PANEL_QUERY).matches;
}
