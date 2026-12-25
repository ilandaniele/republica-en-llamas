import { atomOf, createConquestGame } from '../../conquest/index.js';
import type { Atom, ConquestOptions, ConquestState, ConquestWorld } from '../../conquest/index.js';

export const civilianGame = (seed = 1, options: Partial<ConquestOptions> = {}): ConquestState =>
  createConquestGame(seed, { playerName: 'Vera', home: '14', world: true, ...options });

export const presidentGame = (seed = 1): ConquestState =>
  answered(civilianGame(seed, { home: '02', scenarioId: 'libertad_avanza_2023', startAs: 'president' }));

/** Leaves the table empty, so that orders can be given. */
export const answered = (state: ConquestState): ConquestState => ({
  ...state,
  pendingEvent: null,
  ...(state.presidency && { presidency: { ...state.presidency, cardId: null } }),
  world: { ...state.world!, cards: [] },
});

export const withWorldPart = (state: ConquestState, part: Partial<ConquestWorld>): ConquestState => ({
  ...state,
  world: { ...state.world!, ...part },
});

export const withAtom = (state: ConquestState, part: Partial<Atom>): ConquestState =>
  withWorldPart(state, { atom: { ...atomOf(state), ...part } });

export const rich = (state: ConquestState, funds = 500): ConquestState => ({
  ...state,
  player: { ...state.player, funds },
});
