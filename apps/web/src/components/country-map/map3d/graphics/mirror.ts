import { Matrix4, PlaneGeometry } from 'three';
import type { Camera, Object3D, Scene, ShaderMaterial, WebGLRenderer } from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

/** The mirror does not see what is on this layer, which the camera of the map has to turn on. */
export const UNMIRRORED = 1;
const TEXELS = 768;
/** Seen from higher than this over the ground, or from farther, water shows its bed and not what it reflects. */
const MIN_TILT = 0.72;
const MAX_HEIGHT = 5;
/** Seconds a reflection lasts while the camera stays still, and while it moves. */
const STALE = 0.6;
const STALE_MOVING = 0.1;

/** The scene upside down, for the water to reflect while the camera is low enough to notice. */
export class WaterMirror {
  readonly uniforms;
  private readonly reflector: Reflector;
  private readonly drawnFrom = new Matrix4();
  private drawnAt = -STALE;

  constructor() {
    this.reflector = new Reflector(new PlaneGeometry(1, 1), {
      textureWidth: TEXELS,
      textureHeight: TEXELS / 2,
      clipBias: 0.002,
      multisample: 0,
    });
    this.reflector.rotation.x = -Math.PI / 2;
    this.reflector.updateMatrixWorld();
    const { textureMatrix } = (this.reflector.material as ShaderMaterial).uniforms;
    this.uniforms = {
      tMirror: { value: this.reflector.getRenderTarget().texture },
      uMirrorMatrix: { value: textureMatrix!.value as Matrix4 },
      uMirror: { value: 0 },
    };
  }

  /** Draws everything but the water itself, only when the last drawing no longer serves. */
  draw(gl: WebGLRenderer, scene: Scene, camera: Camera, water: Object3D, now: number) {
    const tilt = Math.acos(Math.min(1, camera.matrixWorld.elements[9]!));
    const isLow = camera.position.y < MAX_HEIGHT && tilt > MIN_TILT;
    this.uniforms.uMirror.value = isLow ? 1 : 0;
    const lasts = this.drawnFrom.equals(camera.matrixWorld) ? STALE : STALE_MOVING;
    if (!isLow || now - this.drawnAt < lasts) return;
    this.drawnFrom.copy(camera.matrixWorld);
    this.drawnAt = now;
    this.reflector.getReflectionCamera(camera).layers.disable(UNMIRRORED);
    water.visible = false;
    const { geometry, material } = this.reflector;
    this.reflector.onBeforeRender(gl, scene, camera, geometry, material as never, null as never);
    water.visible = true;
  }

  dispose() {
    this.reflector.dispose();
  }
}

/** What the shader of the water reads when there is no mirror. */
export const NO_MIRROR = {
  tMirror: { value: null },
  uMirrorMatrix: { value: new Matrix4() },
  uMirror: { value: 0 },
};
