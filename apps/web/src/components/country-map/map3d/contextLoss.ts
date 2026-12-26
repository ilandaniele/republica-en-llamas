/** Time the browser gets to give the graphics back, as it does when the player returns to the app. */
export const RESTORE_WAIT = 3000;

interface ContextHandlers {
  onRestored: () => void;
  onGone: () => void;
}

/** Reports a canvas that lost its graphics context: whether it came back or it is gone for good. */
export function watchContext(canvas: HTMLCanvasElement, { onRestored, onGone }: ContextHandlers): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const giveUp = () => {
    if (document.hidden) timer = setTimeout(giveUp, RESTORE_WAIT);
    else onGone();
  };
  const lost = () => {
    clearTimeout(timer);
    timer = setTimeout(giveUp, RESTORE_WAIT);
  };
  const restored = () => {
    clearTimeout(timer);
    onRestored();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  return () => {
    clearTimeout(timer);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
  };
}
