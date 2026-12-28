import { useLayoutEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Matrix4, RingGeometry } from 'three';
import type { BufferGeometry, InstancedMesh, PerspectiveCamera } from 'three';
import { useDisposable } from '../../../../components/country-map/map3d/resources.js';
import { layFlat, pinScale } from './globeMath.js';
import type { Place } from './globeMath.js';
import { PIN_SHAPES } from '../../../../components/country-map/atlas/nationMarks.js';
import type { PinKind } from '../../../../components/country-map/atlas/nationMarks.js';
import { createPinGeometry } from './pinGeometry.js';

const matrix = new Matrix4();
/** Relative change of size worth moving the pins again. */
const SIZE_STEP = 0.01;

export interface Pin extends Place {
  /** 1 to 10: heavier countries get a slightly bigger pin. */
  power: number;
}

const weight = ({ power }: Pin) => 0.8 + power * 0.045;

/** The same flat shape on many countries, in one draw call and at a steady size on screen. */
function FlatPins({
  pins,
  geometry,
  pixels,
  order,
  beat,
  children,
}: {
  pins: readonly Pin[];
  geometry: BufferGeometry;
  pixels: number;
  order: number;
  /** Seconds a swelling wave takes; none stays still. */
  beat?: number;
  children: ReactNode;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const drawnAt = useRef(0);
  const clock = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    drawnAt.current = 0;
    invalidate();
  }, [pins, pixels, invalidate]);

  useFrame(({ camera, size }, delta) => {
    let scale = pinScale(camera as PerspectiveCamera, size.width, size.height) * pixels;
    if (beat) {
      clock.current = (clock.current + Math.min(delta, 0.05) / beat) % 1;
      const wave = 1 - (1 - clock.current) ** 3;
      scale *= 1 + wave * 1.1;
      const { material } = mesh.current!;
      if (!Array.isArray(material)) material.opacity = 0.9 * (1 - clock.current);
      invalidate();
    }
    if (Math.abs(scale - drawnAt.current) < scale * SIZE_STEP) return;
    drawnAt.current = scale;
    pins.forEach((pin, index) => mesh.current!.setMatrixAt(index, layFlat(matrix, pin, scale * weight(pin))));
    mesh.current!.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      key={pins.length}
      ref={mesh}
      args={[geometry, undefined, pins.length]}
      frustumCulled={false}
      renderOrder={order}
    >
      {children}
    </instancedMesh>
  );
}

export function Pins({ kind, pins, order }: { kind: PinKind; pins: readonly Pin[]; order: number }) {
  const shape = PIN_SHAPES[kind];
  const geometry = useDisposable(useMemo(() => createPinGeometry(shape), [shape]));
  if (!pins.length) return null;
  return (
    <FlatPins pins={pins} geometry={geometry} pixels={shape.size} order={order}>
      <meshBasicMaterial vertexColors transparent depthWrite={false} />
    </FlatPins>
  );
}

/** A thin circle around some pins: the country that is open, or the ones at war, where it beats. */
export function Halo({
  pins,
  color,
  pixels,
  beat,
}: {
  pins: readonly Pin[];
  color: string;
  pixels: number;
  beat?: number;
}) {
  const geometry = useDisposable(useMemo(() => new RingGeometry(0.86, 1, 48), []));
  if (!pins.length) return null;
  return (
    <FlatPins pins={pins} geometry={geometry} pixels={pixels} order={20} {...(beat && { beat })}>
      <meshBasicMaterial color={color} transparent depthWrite={false} />
    </FlatPins>
  );
}
