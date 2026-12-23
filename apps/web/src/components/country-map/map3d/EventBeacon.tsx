import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useFrame } from '@react-three/fiber';
import {
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  MeshBasicMaterial,
  RingGeometry,
} from 'three';
import type { Mesh, Vector3 } from 'three';
import { effectChips } from '../labels.js';
import { SPOTLIGHT_COLORS, spotlightStyle } from '../map/eventSpotlight.js';
import type { EventSpotlight } from '../map/eventSpotlight.js';
import { MapLabel } from './MapLabel.js';
import { useDisposable } from './resources.js';
import { ZoomGroup } from './ZoomGroup.js';

const BEAM_HEIGHT = 1.8;
const BEAM_OPACITY = 0.42;
const RING_LIFT = 0.05;
const PULSE_SECONDS = 1.6;
const RESTING_PULSE = 0.4;

/** A shaft of light that fades out toward the sky. */
function beamGeometry(color: string): CylinderGeometry {
  const beam = new CylinderGeometry(0.03, 0.012, BEAM_HEIGHT, 16, 1, true).translate(0, BEAM_HEIGHT / 2, 0);
  const glow = new Color(color).toArray();
  const heights = beam.attributes.position!;
  const colors = Array.from({ length: heights.count }, (_, index) => [
    ...glow,
    heights.getY(index) > BEAM_HEIGHT / 2 ? 0 : BEAM_OPACITY,
  ]);
  beam.setAttribute('color', new Float32BufferAttribute(colors.flat(), 4));
  return beam;
}

/** Marks the province of the current card with a beam and a pulsing ring; once answered, says what changed. */
export function EventBeacon({
  spotlight,
  position,
  reducedMotion,
}: {
  spotlight: EventSpotlight;
  position: Vector3;
  reducedMotion: boolean;
}) {
  const { t } = useTranslation();
  const { tone, changes, leaving = false } = spotlight;
  const color = SPOTLIGHT_COLORS[tone];
  const ring = useRef<Mesh<RingGeometry, MeshBasicMaterial>>(null);
  const beam = useDisposable(useMemo(() => beamGeometry(color), [color]));
  const band = useDisposable(useMemo(() => new RingGeometry(0.39, 0.42, 64).rotateX(-Math.PI / 2), []));
  const light = useDisposable(
    useMemo(
      () =>
        new MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        }),
      [],
    ),
  );
  const ink = useDisposable(
    useMemo(() => new MeshBasicMaterial({ color, transparent: true, depthTest: false }), [color]),
  );

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = reducedMotion ? RESTING_PULSE : (clock.elapsedTime / PULSE_SECONDS) % 1;
    ring.current.scale.setScalar(0.5 + pulse);
    ring.current.material.opacity = 1 - pulse;
  });

  return (
    <ZoomGroup position={position} base={1}>
      <mesh geometry={beam} material={light} raycast={() => null} />
      <mesh
        ref={ring}
        geometry={band}
        material={ink}
        position={[0, RING_LIFT, 0]}
        renderOrder={2}
        raycast={() => null}
      />
      <MapLabel
        key={tone}
        position={[0, BEAM_HEIGHT * 0.6, 0]}
        text={tone === 'pending' ? '!' : effectChips(t, changes).join('\n')}
        className="conquest-3d-event"
        layer={3}
        style={spotlightStyle(tone)}
        data={{ tone, leaving: String(leaving) }}
      />
    </ZoomGroup>
  );
}
