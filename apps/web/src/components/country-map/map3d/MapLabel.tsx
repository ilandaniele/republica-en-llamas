import { useContext, useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group } from 'three';
import type { LabelBox } from './labelLayout.js';
import { createLabel, labelTransform } from './labelElement.js';
import { LabelSpace } from './labelSpace.js';

export type LabelPosition = Vector3 | readonly [number, number, number];

const point = new Vector3();

/**
 * Text pinned to a map position, drawn as one plain DOM element over the canvas. drei's `Html` mounts a
 * React root per label, and React refuses to unmount those while the 3D view itself is unmounting.
 */
export function MapLabel({
  position,
  text,
  className,
  layer = 1,
  clearAbove = 0,
  style,
  data,
}: {
  position: LabelPosition;
  text: string;
  className: string;
  /** Stacking order among labels. */
  layer?: number;
  /** Pixels over the text, such as the figure it names, that place names keep clear of too. */
  clearAbove?: number;
  style?: CSSProperties;
  data?: Readonly<Record<string, string>>;
}) {
  const anchor = useRef<Group>(null);
  const holder = useRef<HTMLDivElement>(null);
  const box = useRef<LabelBox>(null);
  const size = useRef({ width: 0, height: 0 });
  const space = useContext(LabelSpace);
  const container = useThree((state) => state.gl.domElement.parentElement);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const label = createLabel(container);
    holder.current = label.holder;
    return () => label.holder.remove();
  }, [container]);

  useLayoutEffect(
    () => space.addBadge(() => (holder.current?.style.display === 'none' ? null : box.current)),
    [space],
  );

  useLayoutEffect(() => {
    const label = holder.current!.firstElementChild as HTMLSpanElement;
    holder.current!.style.zIndex = String(layer);
    label.className = className;
    label.textContent = text;
    Object.assign(label.dataset, data);
    for (const [name, value] of Object.entries(style ?? {})) {
      if (name.startsWith('--')) label.style.setProperty(name, String(value));
      else Object.assign(label.style, { [name]: String(value) });
    }
    invalidate();
  });

  useLayoutEffect(() => {
    const label = holder.current!.firstElementChild as HTMLSpanElement;
    size.current = { width: label.offsetWidth, height: label.offsetHeight };
  }, [text, className]);

  useFrame(({ camera, size: view }) => {
    if (!anchor.current || !holder.current) return;
    anchor.current.getWorldPosition(point).project(camera);
    const x = ((point.x + 1) / 2) * view.width;
    const y = ((1 - point.y) / 2) * view.height;
    holder.current.style.display = point.z > 1 ? 'none' : '';
    holder.current.style.transform = labelTransform(x, y);
    const { width, height } = size.current;
    box.current =
      style?.opacity === 0 ? null : { x, y: y - clearAbove / 2, width, height: height + clearAbove };
  });

  return <group ref={anchor} position={position} />;
}
