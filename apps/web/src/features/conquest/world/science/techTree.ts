import {
  TECHNOLOGIES,
  hasTech,
  isInvented,
  openTechnologies,
  scienceIncome,
  technologyOf,
} from '@republica/game-engine';
import type { ConquestState, TechBranch, Technology } from '@republica/game-engine';

/** Science sits between the two branches that borrow from it, so the lines stay short. */
export const BRANCHES: readonly TechBranch[] = ['defense', 'science', 'economy', 'atomic', 'state'];
/** Drawn upside down, to keep what it borrows from science close to science. */
const FLIPPED: TechBranch = 'economy';

export type TechState = 'done' | 'current' | 'open' | 'locked' | 'future';

export function techState(game: ConquestState, { id }: Technology): TechState {
  if (hasTech(game, id)) return 'done';
  if (game.world!.research.current === id) return 'current';
  if (!isInvented(game, id)) return 'future';
  return openTechnologies(game).some((open) => open.id === id) ? 'open' : 'locked';
}

/** Turns of work at today's pace; what is already studied counts for the next project. */
export function turnsFor(game: ConquestState, technology: Technology): number {
  const studied = techState(game, technology) === 'open' ? game.world!.research.progress : 0;
  return Math.max(1, Math.ceil((technology.cost - studied) / scienceIncome(game)));
}

/** The technology and everything it needs, all the way back. */
export function pathTo(id: string): ReadonlySet<string> {
  return new Set([id, ...technologyOf(id).needs.flatMap((need) => [...pathTo(need)])]);
}

/** Measures of the drawing: widths in percent, heights in rem. */
export const NODE_WIDTH = 21.25;
export const NODE_HEIGHT = 3.65;
const GUTTER = (100 - 4 * NODE_WIDTH) / 3;
const ROW = NODE_HEIGHT + 0.45;
const BRANCH_GAP = 0.9;
const BRANCH_HEIGHT = ROW + NODE_HEIGHT;
export const TREE_HEIGHT = BRANCHES.length * BRANCH_HEIGHT + (BRANCHES.length - 1) * BRANCH_GAP;

export const branchTop = (branch: TechBranch): number =>
  BRANCHES.indexOf(branch) * (BRANCH_HEIGHT + BRANCH_GAP);

export interface PlacedTech {
  technology: Technology;
  x: number;
  y: number;
}

const inTier = (branch: TechBranch, tier: number) =>
  TECHNOLOGIES.filter((technology) => technology.branch === branch && technology.tier === tier);

function placeBranch(branch: TechBranch): PlacedTech[] {
  const placed = new Map<string, PlacedTech>();
  for (let tier = 0; tier < 4; tier++) {
    const height = ({ needs }: Technology) => placed.get(needs[0] ?? '')?.y ?? 0;
    const column = inTier(branch, tier);
    const ordered = (tier === 1 && branch === FLIPPED ? column.reverse() : column).sort(
      (a, b) => height(a) - height(b),
    );
    ordered.forEach((technology, slot) => {
      const row = ordered.length === 1 ? 0.5 : slot;
      placed.set(technology.id, {
        technology,
        x: tier * (NODE_WIDTH + GUTTER),
        y: branchTop(branch) + row * ROW,
      });
    });
  }
  return [...placed.values()];
}

const PLACED = new Map(BRANCHES.map((branch) => [branch, placeBranch(branch)]));
export const placedIn = (branch: TechBranch): PlacedTech[] => PLACED.get(branch)!;
const PLACE_OF = new Map([...PLACED.values()].flat().map((place) => [place.technology.id, place]));

export interface Connector {
  from: string;
  to: string;
  d: string;
}

const CORNER_X = 0.9;
const CORNER_Y = 0.42;
const PORT_GAP = 0.8;

function elbow(x1: number, y1: number, lane: number, x2: number, y2: number): string {
  const fall = y2 - y1;
  if (Math.abs(fall) < 0.01) return `M${x1} ${y1}H${x2}`;
  const corner = Math.sign(fall) * Math.min(CORNER_Y, Math.abs(fall) / 2);
  return `M${x1} ${y1}H${lane - CORNER_X}Q${lane} ${y1} ${lane} ${y1 + corner}V${y2 - corner}Q${lane} ${y2} ${lane + CORNER_X} ${y2}H${x2}`;
}

/** What other branches borrow travels on its own lane, clear of the lines inside a branch. */
const lendsAbroad = (id: string, branch: TechBranch) =>
  TECHNOLOGIES.some((technology) => technology.branch !== branch && technology.needs.includes(id));

function connectorsTo({ technology, x, y }: PlacedTech): Connector[] {
  const sources = technology.needs.map((need) => PLACE_OF.get(need)!).sort((a, b) => a.y - b.y);
  return sources.map((source, index) => {
    const { id, branch } = source.technology;
    const start = source.x + NODE_WIDTH;
    const lane = start + GUTTER * (lendsAbroad(id, branch) ? 0.66 : 0.34);
    const port = sources.length > 1 ? (index - (sources.length - 1) / 2) * PORT_GAP : 0;
    const middle = NODE_HEIGHT / 2;
    return {
      from: id,
      to: technology.id,
      d: elbow(start, source.y + middle, lane, x, y + middle + port),
    };
  });
}

export const CONNECTORS: readonly Connector[] = [...PLACE_OF.values()].flatMap(connectorsTo);
