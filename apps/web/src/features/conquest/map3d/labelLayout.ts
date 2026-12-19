export interface LabelCandidate {
  id: string;
  /** Screen pixels of the label center. */
  x: number;
  y: number;
  /** Normalized device depth; above 1 means behind the camera. */
  depth: number;
  width: number;
  height: number;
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

function inView(label: LabelCandidate, viewport: Viewport): boolean {
  return (
    label.depth < 1 && label.x >= 0 && label.y >= 0 && label.x <= viewport.width && label.y <= viewport.height
  );
}

function overlaps(a: LabelCandidate, b: LabelCandidate): boolean {
  return (
    Math.abs(a.x - b.x) * 2 < a.width + b.width + LABEL_GAP_PX * 2 &&
    Math.abs(a.y - b.y) * 2 < a.height + b.height + LABEL_GAP_PX * 2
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
