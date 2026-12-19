import { BLOC_IDS, createRng } from '@republica/game-engine';
import type { ChamberBlocs, ChamberId, ChamberTally } from '@republica/game-engine';
import { CHAMBER_LAYOUTS, CX, CY } from './congressData.js';
import type { Seat, VoteStatus } from './congressData.js';

function seatPositions(chamber: ChamberId): Array<{ x: number; y: number }> {
  const { rows, radii } = CHAMBER_LAYOUTS[chamber];
  return rows.flatMap((count, row) => {
    const r = radii[row]!;
    return Array.from({ length: count }, (_, i) => {
      const angle = Math.PI * (1 - i / (count - 1));
      return { x: CX + r * Math.cos(angle), y: CY - r * Math.sin(angle) };
    });
  });
}

export function computeSeats(blocs: ChamberBlocs, chamber: ChamberId): Seat[] {
  const positions = seatPositions(chamber);
  const order = BLOC_IDS.flatMap((bloc) => Array.from({ length: blocs[bloc] }, () => bloc));
  const sorted = positions.map((pos, index) => ({ ...pos, index })).sort((a, b) => a.x - b.x);
  const seats: Seat[] = new Array(positions.length);
  sorted.forEach((pos, sortedIndex) => {
    seats[pos.index] = { x: pos.x, y: pos.y, bloc: order[sortedIndex] ?? 'independent', index: pos.index };
  });
  return seats;
}

export function seatStatuses(seats: Seat[], tally: ChamberTally | undefined): VoteStatus[] {
  const statuses: VoteStatus[] = seats.map(() => 'pending');
  if (!tally) return statuses;
  const rng = createRng(tally.yes * 1009 + tally.absent * 31 + tally.abstain);
  for (const bloc of tally.blocs) {
    const pool: VoteStatus[] = [
      ...Array<VoteStatus>(bloc.yes).fill('yes'),
      ...Array<VoteStatus>(bloc.no).fill('no'),
      ...Array<VoteStatus>(bloc.abstain).fill('abstain'),
      ...Array<VoteStatus>(bloc.absent).fill('absent'),
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    seats
      .filter((seat) => seat.bloc === bloc.bloc)
      .forEach((seat, i) => {
        statuses[seat.index] = pool[i] ?? 'absent';
      });
  }
  return statuses;
}
