/** An empty label over the canvas: the holder follows the map, and the text goes in its only child. */
export function createLabel(container: HTMLElement | null): {
  holder: HTMLDivElement;
  text: HTMLSpanElement;
} {
  const holder = document.createElement('div');
  holder.className = 'conquest-3d-label';
  holder.setAttribute('aria-hidden', 'true');
  const text = document.createElement('span');
  holder.append(text);
  container?.append(holder);
  return { holder, text };
}

export const labelTransform = (x: number, y: number) =>
  `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
