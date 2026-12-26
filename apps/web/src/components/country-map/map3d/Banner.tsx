import { useMemo } from 'react';
import { CanvasTexture, DoubleSide, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import type { ConquestForce } from '@republica/game-engine';
import { IN_MEMORY, useDisposable } from './resources.js';

/** Width and height of the cloth. */
const CLOTH = [0.12, 0.075] as const;
const FOLDS = 12;
export const POLE_HEIGHT = 0.27;
/** Part of the pole that goes into the ground, whatever its slope. */
const POLE_FOOT = 0.04;
const PIXELS = [96, 60] as const;

type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

const bands =
  (...colors: string[]): Paint =>
  (context, width, height) =>
    colors.forEach((color, index) => {
      context.fillStyle = color;
      context.fillRect(0, (height * index) / colors.length, width, height / colors.length + 1);
    });

const withDisc =
  (cloth: Paint, color: string): Paint =>
  (context, width, height) => {
    cloth(context, width, height);
    context.fillStyle = color;
    context.beginPath();
    context.arc(width / 2, height / 2, height * 0.12, 0, Math.PI * 2);
    context.fill();
  };

const FLAGS: Record<ConquestForce, Paint> = {
  state: withDisc(bands('#7cb8e4', '#f7f7f2', '#7cb8e4'), '#e8ad2f'),
  rebels: bands('#b3262b', '#191517'),
  foreign: bands('#26282b', '#d9d6cc', '#26282b'),
  resistance: withDisc(bands('#c08a1e', '#2a1d08'), '#f2e2b0'),
};

/** Cloth blown to one side: folds grow away from the pole, which holds its left edge. */
function clothGeometry(): PlaneGeometry {
  const cloth = new PlaneGeometry(...CLOTH, FOLDS, 2).translate(CLOTH[0] / 2, 0, 0);
  const position = cloth.attributes.position!;
  for (let i = 0; i < position.count; i++) {
    const along = position.getX(i) / CLOTH[0];
    const fold = Math.sin(along * 8.5 + position.getY(i) * 16) * 0.013 * Math.sqrt(along);
    position.setXYZ(i, position.getX(i) * 0.94, position.getY(i) - along * along * 0.012, fold);
  }
  cloth.computeVertexNormals();
  return cloth;
}

function flagTexture(paint: Paint): CanvasTexture {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = PIXELS;
  paint(canvas.getContext('2d', IN_MEMORY)!, ...PIXELS);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** A flag on its pole: plain in the `color` of a party or player or, without one, that of an armed force. */
export function Banner({ force = 'state', color }: { force?: ConquestForce; color?: string | undefined }) {
  const cloth = useDisposable(useMemo(() => clothGeometry(), []));
  const texture = useDisposable(
    useMemo(() => flagTexture(color ? bands(color) : FLAGS[force]), [force, color]),
  );
  const material = useDisposable(
    useMemo(() => new MeshStandardMaterial({ map: texture, side: DoubleSide, roughness: 0.85 }), [texture]),
  );
  return (
    <>
      <mesh position={[0, (POLE_HEIGHT - POLE_FOOT) / 2, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.0019, 0.0026, POLE_HEIGHT + POLE_FOOT, 8]} />
        <meshStandardMaterial color="#c9c4b4" roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh position={[0, POLE_HEIGHT, 0]} raycast={() => null}>
        <sphereGeometry args={[0.0045, 10, 8]} />
        <meshStandardMaterial color="#d7ab45" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh
        geometry={cloth}
        material={material}
        position={[0, POLE_HEIGHT - CLOTH[1] / 2 - 0.006, 0]}
        castShadow
        raycast={() => null}
      />
    </>
  );
}
