import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group } from 'three';

type LabelPosition = Vector3 | readonly [number, number, number];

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
  style,
  data,
}: {
  position: LabelPosition;
  text: string;
  className: string;
  /** Stacking order among labels. */
  layer?: number;
  style?: CSSProperties;
  data?: Readonly<Record<string, string>>;
}) {
  const anchor = useRef<Group>(null);
  const holder = useRef<HTMLDivElement>(null);
  const container = useThree((state) => state.gl.domElement.parentElement);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const outer = document.createElement('div');
    outer.className = 'conquest-3d-label';
    outer.setAttribute('aria-hidden', 'true');
    outer.append(document.createElement('span'));
    holder.current = outer;
    container?.append(outer);
    return () => outer.remove();
  }, [container]);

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

  useFrame(({ camera, size }) => {
    if (!anchor.current || !holder.current) return;
    anchor.current.getWorldPosition(point).project(camera);
    const x = ((point.x + 1) / 2) * size.width;
    const y = ((1 - point.y) / 2) * size.height;
    holder.current.style.display = point.z > 1 ? 'none' : '';
    holder.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  });

  return <group ref={anchor} position={position} />;
}

/** The name of a city, country, sea or group of islands. */
export function PlaceLabel({
  position,
  name,
  kind,
}: {
  position: LabelPosition;
  name: string;
  kind: string;
}) {
  return <MapLabel position={position} text={name} className="conquest-3d-place" data={{ kind }} />;
}
