export const REBELS_PATTERN_ID = 'conquest-rebels';
export const FOREIGN_PATTERN_ID = 'conquest-foreign';
export const ARROW_COLORS = { move: '#f5d020', won: '#e05555', held: '#a0a0a0' } as const;
export type ArrowKind = keyof typeof ARROW_COLORS;
export const arrowId = (kind: ArrowKind) => `conquest-arrow-${kind}`;
