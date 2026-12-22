export type HomeMode = 'president' | 'conquest' | 'career' | 'eras' | 'daily' | 'debate';

interface HomeModeScene {
  id: HomeMode;
  /** Image shown on the stage; the president plays in front of the live Casa Rosada. */
  scene?: string;
}

export const HOME_MODES: HomeModeScene[] = [
  { id: 'president' },
  { id: 'conquest', scene: 'event_char_min_002' },
  { id: 'career', scene: 'event_con_005' },
  { id: 'eras', scene: 'event_hist_corral_002' },
  { id: 'daily', scene: 'event_cri_impeach_001' },
  { id: 'debate', scene: 'event_char_per_001' },
];
