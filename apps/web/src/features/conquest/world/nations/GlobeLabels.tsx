import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { createLabel, labelTransform } from '../../../../components/country-map/map3d/labelElement.js';
import { visibleLabels } from '../../../../components/country-map/map3d/labelLayout.js';
import { onScreen } from './globeMath.js';
import type { Place } from './globeMath.js';

export interface GlobeLabel extends Place {
  id: string;
  text: string;
  tone: 'open' | 'home' | 'war' | 'tense' | 'plain';
  /** Drawn even over other names. */
  forced: boolean;
}

interface Drawn extends GlobeLabel {
  holder: HTMLDivElement;
  width: number;
  height: number;
}

/** From the middle of the pin to the middle of its name. */
const DROP_PX = 24;
/** Room for the buttons on the right. */
const CONTROLS_PX = 60;

/** Names under the pins that matter, given the most important first; those that would collide stay hidden. */
export function GlobeLabels({ labels }: { labels: readonly GlobeLabel[] }) {
  const container = useThree((state) => state.gl.domElement.parentElement);
  const invalidate = useThree((state) => state.invalidate);
  const drawn = useRef<Drawn[]>([]);

  useLayoutEffect(() => {
    drawn.current = labels.map((label) => {
      const { holder, text } = createLabel(container);
      text.className = 'nations-globe-label';
      text.dataset.tone = label.tone;
      text.textContent = label.text;
      return { ...label, holder, width: text.offsetWidth, height: text.offsetHeight };
    });
    invalidate();
    return () => drawn.current.forEach(({ holder }) => holder.remove());
  }, [labels, container, invalidate]);

  useFrame(({ camera, size }) => {
    const candidates = drawn.current.flatMap((label, index) => {
      const spot = onScreen(label, camera as PerspectiveCamera, size.width, size.height);
      if (!spot) return [];
      const { id, forced, width, height } = label;
      const { x } = spot;
      const y = spot.y + DROP_PX;
      const isCut = x < width / 2 || x + width / 2 > size.width - CONTROLS_PX || y + height / 2 > size.height;
      return isCut && !forced ? [] : { id, forced, width, height, x, y, depth: 0, rank: -index };
    });
    const shown = visibleLabels(candidates, size);
    drawn.current.forEach(({ id, holder }) => {
      const at = shown.has(id) && candidates.find((candidate) => candidate.id === id);
      holder.style.visibility = at ? 'visible' : 'hidden';
      if (at) holder.style.transform = labelTransform(at.x, at.y);
    });
  });

  return null;
}
