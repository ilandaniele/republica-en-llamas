import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Group } from 'three';
import { asideOf } from '../../world/mapWorld.js';
import type { MapPiece } from '../../world/mapWorld.js';
import { Banner } from '../Banner.js';
import { MapLabel } from '../MapLabel.js';
import type { MapModels } from '../models.js';
import { groundAt } from '../ground.js';
import { FIGURE_FACTOR, useZoomScale } from '../zoomScale.js';
import { cellSpot, surfaceAt } from './cells.js';
import { Formation } from './Formation.js';
import { gaitOf, isWalker } from './gait.js';
import type { Gait } from './gait.js';
import { marchAlong } from './march.js';
import type { March } from './march.js';
import { HeroMark, SideRing } from './PieceMarks.js';
import { PIECE_LOOKS } from './pieceLooks.js';
import { keepFigure, markWalking } from './pieceSpots.js';

export const PIECE_SCALE = 2.5;
const UP = new Vector3(0, 1, 0);
const TURN_SPEED = 12;
/** Between two pieces of the same cell. */
const ASIDE = 0.16;
const SWELL = 0.0012;
const FLAG = { at: [-0.062, 0, -0.035], scale: 0.6 } as const;
const BADGE_AT = [0, 0.19, 0] as const;
const NAME_AT = [0, 0, 0.09] as const;
/** Height on screen of a figure over its name, in pixels. */
const FIGURE_PX = 54;

const lean = new Quaternion();
const heading = new Quaternion();
const before = new Vector3();

/**
 * Walks a group along every new trail and rests it on its cell; `turn` keeps the way it faces. While something covers
 * the map it waits where the trail starts.
 */
function useMarch(
  { id, cell, trail, look }: MapPiece,
  gait: Gait | null,
  isWaiting: boolean,
  reducedMotion: boolean,
) {
  const { floats } = PIECE_LOOKS[look];
  const group = useZoomScale(PIECE_SCALE, undefined, FIGURE_FACTOR);
  const invalidate = useThree((state) => state.invalidate);
  const march = useRef<{ way: March; share: number } | null>(null);
  const turn = useRef(Math.PI * 0.12);
  const lastTrail = useRef(trail);

  const rest = (node: Group) => {
    node.position.copy(cellSpot(cell));
  };

  useLayoutEffect(() => {
    const isNew = trail !== lastTrail.current;
    lastTrail.current = trail;
    const way = isNew && !reducedMotion && trail ? marchAlong(trail, gait !== null) : null;
    march.current = way && { way, share: 0 };
    markWalking(id, way !== null);
    if (way && group.current) turn.current = way.at(0, group.current.position);
    if (!way && group.current) rest(group.current);
    invalidate();
  }, [trail, cell]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => invalidate(), [isWaiting, invalidate]);
  useEffect(() => () => void markWalking(id, false), [id]);

  useFrame(({ clock }, delta) => {
    const node = group.current;
    if (!node) return;
    let facing = turn.current;
    before.copy(node.position);
    if (march.current && !isWaiting) {
      const { way } = march.current;
      march.current.share = Math.min(1, march.current.share + Math.min(delta, 1 / 20) / way.seconds);
      facing = way.at(march.current.share, node.position);
      if (march.current.share === 1) {
        march.current = null;
        markWalking(id, false);
        rest(node);
      }
      invalidate();
    }
    const gap = MathUtils.euclideanModulo(facing - turn.current + Math.PI, Math.PI * 2) - Math.PI;
    turn.current += gap * Math.min(1, delta * TURN_SPEED);
    const { x, z } = node.position;
    const walked = Math.hypot(x - before.x, z - before.z);
    if (gait && (walked || gait.isMoving())) {
      gait.step(walked, Math.min(delta, 1 / 20), node.scale.x * PIECE_LOOKS[look].scale);
      invalidate();
    }
    lean.setFromUnitVectors(UP, surfaceAt(x, z).normal);
    node.quaternion.copy(lean.multiply(heading.setFromAxisAngle(UP, turn.current)));
    const ground = groundAt(x, z);
    const swell = floats && !reducedMotion ? Math.sin(clock.elapsedTime * 1.4 + cell) * SWELL : 0;
    node.position.setY(Math.max(0, ground.isLand ? ground.y : 0) + swell);
  });

  return group;
}

/** A figure, column, ship or aircraft with its flag, its strength and the ring of its side. */
export function Piece({
  piece,
  isPicked,
  isWaiting,
  models,
  reducedMotion,
}: {
  piece: MapPiece;
  isPicked: boolean;
  isWaiting: boolean;
  models: MapModels;
  reducedMotion: boolean;
}) {
  const { side, strength, look: kind, name, isYours, isEnemy, id } = piece;
  const look = PIECE_LOOKS[kind];
  const gait = useMemo(() => (isWalker(look.model) ? gaitOf(look.model) : null), [look.model]);
  useEffect(() => () => gait?.material.dispose(), [gait]);
  const group = useMarch(piece, gait, isWaiting, reducedMotion);
  const isHero = id === 'hero';
  const [x, z] = asideOf(piece);
  const keep = useMemo(() => keepFigure(id), [id]);
  const crowd = side === 'foreign' ? models.forceMaterials.foreign : models.material;
  const material = gait?.material ?? crowd;
  const badge = useMemo(
    () => ({ side, yours: String(isYours), picked: String(isPicked) }),
    [side, isYours, isPicked],
  );
  return (
    <group ref={group} scale={PIECE_SCALE}>
      <group ref={keep} position={[x * ASIDE, 0, z * ASIDE]}>
        <SideRing
          side={isHero ? 'hero' : side}
          isPicked={isPicked}
          isEnemy={isEnemy}
          reducedMotion={reducedMotion}
        />
        <Formation look={look} strength={strength} models={models} material={material} />
        {isHero ? (
          <HeroMark reducedMotion={reducedMotion} />
        ) : (
          <group position={FLAG.at} scale={FLAG.scale}>
            <Banner force={side} />
          </group>
        )}
        {strength !== undefined && (
          <MapLabel
            position={BADGE_AT}
            text={String(strength)}
            className="conquest-3d-strength"
            layer={isPicked ? 4 : 2}
            data={badge}
          />
        )}
        {(isPicked || isHero) && (
          <MapLabel
            position={NAME_AT}
            text={name}
            className="conquest-3d-piece-name"
            layer={3}
            clearAbove={FIGURE_PX}
            data={badge}
          />
        )}
      </group>
    </group>
  );
}
