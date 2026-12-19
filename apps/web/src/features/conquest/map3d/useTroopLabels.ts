import { useEffect, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { commandedProvinces } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { BADGE_HEIGHT, SELECTED_LIFT, troopAnchor } from './geometry.js';
import { badgeSize, labelRank, sameLabels, visibleLabels } from './labelLayout.js';
import type { LabelCandidate } from './labelLayout.js';

const NO_LABELS: ReadonlySet<string> = new Set();

/** Re-runs the label collision pass on every rendered frame, so camera moves and resizes update it. */
export function useTroopLabels(
  game: ConquestState,
  heights: Record<string, number>,
  selected: string | null,
  hovered: string | null,
): ReadonlySet<string> {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const [visible, setVisible] = useState(NO_LABELS);
  const commanded = useMemo(() => new Set(commandedProvinces(game)), [game]);

  useEffect(() => invalidate(), [game, selected, hovered, invalidate]);

  useFrame(() => {
    if (!game.warMode) return;
    camera.updateMatrixWorld();
    const candidates = Object.values(game.provinces).map((province): LabelCandidate => {
      const point = troopAnchor(province.id, heights[province.id]!);
      point.y += BADGE_HEIGHT + (province.id === selected ? SELECTED_LIFT : 0);
      point.project(camera);
      return {
        id: province.id,
        x: ((point.x + 1) / 2) * size.width,
        y: ((1 - point.y) / 2) * size.height,
        depth: point.z,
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
