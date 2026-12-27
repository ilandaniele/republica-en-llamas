import type { GameState } from '@republica/game-engine';

const LOW_APPROVAL = 30;

export const isUnpopular = ({ political }: GameState): boolean => political.popularity < LOW_APPROVAL;
