import type { PlaceRank } from './placeRanks.js';

export interface LabelBox {
  /** Screen pixels of the label center. */
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PlacedLabel extends LabelBox {
  /** Normalized device depth; above 1 means behind the camera. */
  depth: number;
}

export interface LabelCandidate extends PlacedLabel {
  id: string;
  /** Selected and hovered provinces always show their count. */
  forced: boolean;
  rank: number;
}

export interface Viewport {
  width: number;
  height: number;
}

const LABEL_GAP_PX = 3;
const BADGE_HEIGHT_PX = 19;
const BADGE_MIN_WIDTH_PX = 22;
const DIGIT_WIDTH_PX = 7;
const BADGE_PADDING_PX = 12;

export function badgeSize(troops: number): { width: number; height: number } {
  const digits = String(troops).length;
  return {
    width: Math.max(BADGE_MIN_WIDTH_PX, digits * DIGIT_WIDTH_PX + BADGE_PADDING_PX),
    height: BADGE_HEIGHT_PX,
  };
}

/** Provinces the player commands outrank the rest; bigger armies break the tie. */
export function labelRank(commanded: boolean, troops: number): number {
  return (commanded ? 1_000_000 : 0) + troops;
}

function inView(label: PlacedLabel, viewport: Viewport): boolean {
  return (
    label.depth < 1 && label.x >= 0 && label.y >= 0 && label.x <= viewport.width && label.y <= viewport.height
  );
}

function overlaps(a: LabelBox, b: LabelBox, gap = LABEL_GAP_PX): boolean {
  return (
    Math.abs(a.x - b.x) * 2 < a.width + b.width + gap * 2 &&
    Math.abs(a.y - b.y) * 2 < a.height + b.height + gap * 2
  );
}

function byImportance(a: LabelCandidate, b: LabelCandidate): number {
  return Number(b.forced) - Number(a.forced) || b.rank - a.rank || a.id.localeCompare(b.id);
}

/** Greedy placement: the most important labels claim their spot, any label that would overlap one is hidden. */
export function visibleLabels(candidates: readonly LabelCandidate[], viewport: Viewport): Set<string> {
  const placed: LabelCandidate[] = [];
  for (const label of [...candidates].sort(byImportance)) {
    if (!inView(label, viewport)) continue;
    if (label.forced || !placed.some((other) => overlaps(label, other))) placed.push(label);
  }
  return new Set(placed.map((label) => label.id));
}

export function sameLabels(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((id) => b.has(id));
}

export interface PlaceCandidate extends PlacedLabel, PlaceRank {
  /** Seas and big countries have a label for each view; only the first that fits shows. */
  name: string;
  /** World units from the camera. */
  distance: number;
  /** Whether it is on screen already. */
  shown: boolean;
}

/** Hidden names need clear room, and to be well within reach, to come back: no blinking as the camera moves. */
const NEW_NAME_GAP_PX = 6;
const NEW_NAME_REACH = 0.93;

/** Whether a name is on screen from its first letter to its last. */
function isWhole(
  { x, y, depth, width, height }: PlaceCandidate,
  viewport: Viewport,
  margin: number,
): boolean {
  return (
    depth < 1 &&
    Math.abs(x - viewport.width / 2) <= (viewport.width - width) / 2 - margin &&
    Math.abs(y - viewport.height / 2) <= (viewport.height - height) / 2 - margin
  );
}

/** The place names that fit, given the most important first: none covers a badge or a better name. */
export function layoutPlaces(
  byRank: readonly PlaceCandidate[],
  badges: readonly LabelBox[],
  viewport: Viewport,
): Set<PlaceCandidate> {
  const placed = new Set<PlaceCandidate>();
  const taken: LabelBox[] = [...badges];
  const names = new Set<string>();
  for (const place of byRank) {
    const { name, shown, distance, reach } = place;
    if (names.has(name)) continue;
    if (
      !isWhole(place, viewport, shown ? 0 : NEW_NAME_GAP_PX) ||
      distance > reach * (shown ? 1 : NEW_NAME_REACH)
    )
      continue;
    if (taken.some((other) => overlaps(place, other, shown ? 0 : NEW_NAME_GAP_PX))) continue;
    placed.add(place);
    names.add(name);
    taken.push(place);
  }
  return placed;
}
