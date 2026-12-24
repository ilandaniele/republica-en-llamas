import type { SceneName } from '../../components/scene/SceneBackdrop.js';

export type HomeMode = 'conquest' | 'president' | 'career' | 'eras' | 'daily' | 'debate';

/** The game itself, then the short card games around it. */
export const HOME_MODES: { id: HomeMode; scene: SceneName }[] = [
  { id: 'conquest', scene: 'plaza' },
  { id: 'president', scene: 'balcon' },
  { id: 'career', scene: 'barrio' },
  { id: 'eras', scene: 'mesa' },
  { id: 'daily', scene: 'despacho' },
  { id: 'debate', scene: 'estudio' },
];
