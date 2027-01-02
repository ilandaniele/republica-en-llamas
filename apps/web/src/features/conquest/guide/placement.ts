export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
type Size = Pick<Box, 'width' | 'height'>;

export type Side = 'above' | 'below' | 'right' | 'left';
const SIDES: readonly Side[] = ['above', 'below', 'right', 'left'];
/** Next to a panel on the left the card goes outside it, not over its other buttons. */
const SIDES_OF_A_PANEL: readonly Side[] = ['right', 'above', 'below', 'left'];

export interface Placement {
  side: Side;
  left: number;
  top: number;
  /** Where along its edge the card points from, in pixels. */
  arrow: number;
}

const GAP = 18;
const MARGIN = 12;
const ARROW_INSET = 22;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));

/** Where the card goes so that it points at what it explains, whole inside the screen and without covering it. */
export function placeBeside(target: Box, card: Size, screen: Size): Placement {
  const right = target.left + target.width;
  const bottom = target.top + target.height;
  const room: Record<Side, number> = {
    above: target.top - card.height,
    below: screen.height - bottom - card.height,
    right: screen.width - right - card.width,
    left: target.left - card.width,
  };
  const roomiest = SIDES.reduce((best, side) => (room[side] > room[best] ? side : best));
  const order = right < screen.width / 3 ? SIDES_OF_A_PANEL : SIDES;
  const side = order.find((option) => room[option] >= GAP + MARGIN) ?? roomiest;
  const isStacked = side === 'above' || side === 'below';
  const centerX = target.left + target.width / 2;
  const centerY = target.top + target.height / 2;
  const wanted = {
    above: { left: centerX - card.width / 2, top: target.top - GAP - card.height },
    below: { left: centerX - card.width / 2, top: bottom + GAP },
    right: { left: right + GAP, top: centerY - card.height / 2 },
    left: { left: target.left - GAP - card.width, top: centerY - card.height / 2 },
  }[side];
  const left = clamp(wanted.left, MARGIN, Math.max(MARGIN, screen.width - card.width - MARGIN));
  const top = clamp(wanted.top, MARGIN, Math.max(MARGIN, screen.height - card.height - MARGIN));
  const arrow = isStacked
    ? clamp(centerX - left, ARROW_INSET, card.width - ARROW_INSET)
    : clamp(centerY - top, ARROW_INSET, card.height - ARROW_INSET);
  return { side, left, top, arrow };
}
