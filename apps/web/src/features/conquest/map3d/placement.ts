import { Object3D } from 'three';
import type { Matrix4 } from 'three';

const placer = new Object3D();

/** Transform of a prop standing on the map. */
export function placed(at: readonly [number, number, number], turn = 0, scale = 1): Matrix4 {
  placer.position.set(...at);
  placer.rotation.set(0, turn, 0);
  placer.scale.setScalar(scale);
  placer.updateMatrix();
  return placer.matrix.clone();
}
