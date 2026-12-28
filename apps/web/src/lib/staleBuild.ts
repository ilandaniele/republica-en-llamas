declare global {
  interface Window {
    /** Set by `public/release.js`, which loads before the game. */
    retryRelease?: () => boolean;
  }
}

const missingFiles = new WeakSet<Error>();

/** Vite says which import failed because the server does not have the file of this release. */
export function watchMissingFiles() {
  window.addEventListener('vite:preloadError', ({ payload }) => {
    missingFiles.add(payload);
  });
}

/** Whether the screen broke over a missing file and the page is about to load again. */
export function isRetryingRelease(error: unknown): boolean {
  return error instanceof Error && missingFiles.has(error) && (window.retryRelease?.() ?? false);
}
