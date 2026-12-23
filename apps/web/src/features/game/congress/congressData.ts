import { CONGRESS_ACTIONS } from '@republica/game-engine';
import type { BlocId, ChamberId, CongressActionId } from '@republica/game-engine';
import { type IconName } from '../../../components/Icon.js';

export type Phase = 'negotiation' | 'voting' | 'swing' | 'result';
export type VoteStatus = 'pending' | 'yes' | 'no' | 'abstain' | 'absent';
export type SeatBloc = BlocId;

export interface Seat {
  x: number;
  y: number;
  bloc: SeatBloc;
  index: number;
}

export interface ChamberLayout {
  rows: number[];
  radii: number[];
}

export const CHAMBER_LAYOUTS: Record<ChamberId, ChamberLayout> = {
  diputados: { rows: [14, 20, 26, 32, 38, 44, 50, 33], radii: [80, 110, 140, 170, 200, 230, 260, 285] },
  senado: { rows: [8, 11, 14, 18, 21], radii: [110, 150, 190, 230, 270] },
};
export const CX = 300,
  CY = 320;

export const BLOC_COLORS: Record<SeatBloc, string> = {
  government: '#9C27B0',
  hardOpposition: '#1565C0',
  softOpposition: '#FFD600',
  independent: '#78909C',
};
export const VOTE_COLORS: Record<VoteStatus, string | null> = {
  pending: null,
  yes: '#43A047',
  no: '#E53935',
  abstain: '#FFA726',
  absent: '#1e293b',
};

export function seatColor(seat: Seat, vote: VoteStatus): string {
  return VOTE_COLORS[vote] ?? BLOC_COLORS[seat.bloc];
}

const NEG_ACTION_ICONS: Record<CongressActionId, IconName> = {
  radical: 'phone',
  presupuesto: 'coins',
  cadena: 'tv',
  gobernadores: 'handshake',
  decreto: 'bolt',
};

const NEG_ACTION_ORDER: CongressActionId[] = ['radical', 'presupuesto', 'cadena', 'gobernadores', 'decreto'];

export const NEG_ACTIONS = NEG_ACTION_ORDER.map((id) => ({
  id,
  icon: NEG_ACTION_ICONS[id],
  ...CONGRESS_ACTIONS[id],
}));
