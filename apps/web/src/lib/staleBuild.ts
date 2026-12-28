const RELOADED_AT = 'republica-reloaded-at';
const RETRY_AFTER_MS = 60_000;

let missingFile: unknown = null;

/** A page opened before a release asks for files the release removed; Vite says which import failed. */
export function watchMissingFiles() {
  window.addEventListener('vite:preloadError', ({ payload }) => {
    missingFile = payload;
  });
}

/** Reloads the page when a missing file broke the screen, at most once a minute so it can never loop. */
export function reloadIfFileIsMissing(error: unknown): boolean {
  if (!missingFile || error !== missingFile) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT));
    if (Date.now() - last < RETRY_AFTER_MS) return false;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
