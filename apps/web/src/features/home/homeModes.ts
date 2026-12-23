import type { SceneName } from '../../components/scene/SceneBackdrop.js';

export type HomeMode = 'president' | 'conquest' | 'career' | 'eras' | 'daily' | 'debate';

export const HOME_MODES: { id: HomeMode; scene: SceneName }[] = [
  { id: 'president', scene: 'plaza' },
  { id: 'conquest', scene: 'mesa' },
  { id: 'career', scene: 'barrio' },
  { id: 'eras', scene: 'balcon' },
  { id: 'daily', scene: 'despacho' },
  { id: 'debate', scene: 'estudio' },
];
