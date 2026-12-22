import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ConquestState } from '@republica/game-engine';
import { badgeAnchor } from './geometry.js';
import { badgeSize, labelRank, sameLabels, visibleLabels } from './labelLayout.js';
import type { LabelCandidate } from './labelLayout.js';
import { toScreen } from './troopPicking.js';

const NO_LABELS: ReadonlySet<string> = new Set();

/** Re-runs the label collision pass on every rendered frame, so camera moves and resizes update it. */
export function useTroopLabels(
  game: ConquestState,
  shown: ReadonlySet<string>,
  /** Provinces whose troops obey the player: their counts win over the others. */
  commanded: ReadonlySet<string>,
  heights: Record<string, number>,
  selected: string | null,
  hovered: string | null,
): ReadonlySet<string> {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const [visible, setVisible] = useState(NO_LABELS);

  useEffect(() => invalidate(), [game, selected, hovered, invalidate]);

  useFrame(() => {
    camera.updateMatrixWorld();
    const candidates = [...shown].map((id): LabelCandidate => {
      const province = game.provinces[id]!;
      return {
        id: province.id,
        ...toScreen(badgeAnchor(id, heights[id]!, id === selected), camera, size),
        ...badgeSize(province.troops),
        forced: province.id === selected || province.id === hovered,
        rank: labelRank(commanded.has(province.id), province.troops),
      };
    });
    const next = visibleLabels(candidates, size);
    setVisible((current) => (sameLabels(current, next) ? current : next));
  });

  return visible;
}
