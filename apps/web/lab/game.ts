import { crowdedGame } from '../../../packages/game-engine/lab/crowdedGame.js';
import { capitalCell } from '../../../packages/game-engine/src/conquest/world/grid.js';
import { useConquestStore } from '../src/features/conquest/conquestStore.js';
import { spotOfPiece, isPieceWalking } from '../src/components/country-map/map3d/world/pieceSpots.js';

const state = () => useConquestStore.getState();

/** Puts a country full of armies on the real screen, without keeping it as the saved game. */
export function fillCountry(units: number, seed: number) {
  useConquestStore.setState({ game: crowdedGame(units, seed), selected: null, order: null });
}

/** Sends every army of the player's side to a far capital, as if each order had been given by hand. */
export function marchEveryone(): number {
  const provinces = Object.keys(state().game!.provinces);
  const mine = state().game!.world!.units.filter(({ side }) => side === 'state');
  mine.forEach(({ id }, index) =>
    state().command({
      type: 'march_unit',
      unit: id,
      to: capitalCell(provinces[(index * 7) % provinces.length]!),
    }),
  );
  return mine.length;
}

export interface MarchReport {
  walkers: number;
  frames: number;
  /** Frames in which a piece on its way did not move. */
  repeated: number;
  /** Longest step of a piece against the longest it could take in that time. */
  worstJump: number;
}

const FRAME_LIMIT = 900;

/** Follows every piece that walks, frame by frame, until all of them rest. */
export function followMarch(): Promise<MarchReport> {
  const last = new Map<number, [x: number, z: number]>();
  const steps = new Map<number, number[]>();
  const walkers = new Set<number>();
  const report: MarchReport = { walkers: 0, frames: 0, repeated: 0, worstJump: 0 };
  return new Promise((done) => {
    const look = () => {
      const walking = state().game!.world!.units.filter(({ id }) => isPieceWalking(id));
      for (const { id } of walking) {
        const { x, z } = spotOfPiece(id)!;
        const before = last.get(id);
        if (before) {
          const step = Math.hypot(x - before[0], z - before[1]);
          steps.set(id, [...(steps.get(id) ?? []), step]);
          if (step === 0) report.repeated++;
        }
        last.set(id, [x, z]);
        walkers.add(id);
      }
      report.frames++;
      if ((walking.length || report.frames < 20) && report.frames < FRAME_LIMIT) {
        requestAnimationFrame(look);
        return;
      }
      report.walkers = walkers.size;
      for (const taken of steps.values()) {
        const way = taken.reduce((sum, step) => sum + step, 0);
        report.worstJump = Math.max(report.worstJump, Math.max(...taken) / Math.max(way, 1e-6));
      }
      done(report);
    };
    requestAnimationFrame(look);
  });
}
