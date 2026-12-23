/** A mouse or trackpad: hovering makes sense and the device is a computer, not a phone. */
export function hasFinePointer(): boolean {
  return Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
}
