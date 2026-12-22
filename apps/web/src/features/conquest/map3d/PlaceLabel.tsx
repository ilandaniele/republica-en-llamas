import { useContext, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { Group } from 'three';
import { createLabel } from './labelElement.js';
import { LabelSpace } from './labelSpace.js';
import type { LabelPosition } from './MapLabel.js';
import type { PlaceRank } from './placeRanks.js';

/** The name of a city, country, sea or group of islands; `PlaceLabels` decides which ones fit. */
export function PlaceLabel({
  position,
  name,
  kind,
  rank,
  reach,
  drop = 0,
}: PlaceRank & { position: LabelPosition; name: string; kind: string; drop?: number }) {
  const anchor = useRef<Group>(null);
  const space = useContext(LabelSpace);
  const container = useThree((state) => state.gl.domElement.parentElement);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const { holder, text } = createLabel(container);
    text.className = 'conquest-3d-place';
    text.textContent = name;
    text.dataset.kind = kind;
    const forget = space.addPlace({ name, drop, anchor: anchor.current!, holder, text, rank, reach });
    invalidate();
    return () => {
      forget();
      holder.remove();
    };
  }, [space, container, name, kind, rank, reach, drop, invalidate]);

  return <group ref={anchor} position={position} />;
}
