import {
  Color,
  Fog,
  HalfFloatType,
  MathUtils,
  Matrix4,
  NoBlending,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three';
import type { DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { AIR_FRAGMENT, COMPOSE_FRAGMENT, SCREEN_VERTEX } from './atmosphereShaders.js';
import { SKY, SUN_NAME } from './sky.js';

const HALF = 0.5;
/** Share of the haze and of the sun that the fog shows. */
const FOG_LIGHT = 0.8;
const SUN_LIGHT = 0.3;
/** Mist is something to walk into: from these camera heights up it thins out until nothing veils the map. */
const MIST = 0.03;
const MIST_THINS = [0.6, 2.4] as const;

/** Ambient occlusion, volumetric fog and shafts of light, from the depth of what the previous pass drew. */
export class AtmospherePass extends Pass {
  private readonly air = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  private readonly fromClip = { value: new Matrix4() };
  private readonly texel = { value: new Vector2() };
  private readonly look = new ShaderMaterial({
    vertexShader: SCREEN_VERTEX,
    fragmentShader: AIR_FRAGMENT,
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...SKY,
      tDepth: { value: null },
      tSunShadow: { value: null },
      uSunMatrix: { value: new Matrix4() },
      uSunShadow: { value: 0 },
      uProjection: { value: new Matrix4() },
      uFromClip: this.fromClip,
      uToWorld: { value: new Matrix4() },
      uTexel: this.texel,
      uFog: { value: 0 },
    },
  });
  private readonly compose = new ShaderMaterial({
    vertexShader: SCREEN_VERTEX,
    fragmentShader: COMPOSE_FRAGMENT,
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      tAir: { value: this.air.texture },
      uFromClip: this.fromClip,
      uTexel: this.texel,
      uFogColor: { value: new Color() },
      uSunColor: { value: new Color() },
    },
  });
  private readonly quad = new FullScreenQuad();

  constructor(
    private readonly scene: Scene,
    private readonly camera: PerspectiveCamera,
  ) {
    super();
  }

  override setSize(width: number, height: number) {
    this.air.setSize(Math.ceil(width * HALF), Math.ceil(height * HALF));
    this.texel.value.set(1 / this.air.width, 1 / this.air.height);
  }

  override render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget) {
    const { look, compose, camera, scene, quad } = this;
    const sun = scene.getObjectByName(SUN_NAME) as DirectionalLight | undefined;
    const shadow = sun?.castShadow ? sun.shadow : undefined;
    this.fromClip.value.copy(camera.projectionMatrixInverse);
    look.uniforms.tDepth!.value = compose.uniforms.tDepth!.value = readBuffer.depthTexture;
    look.uniforms.uFog!.value = MIST * (1 - MathUtils.smoothstep(camera.position.y, ...MIST_THINS));
    look.uniforms.uProjection!.value = camera.projectionMatrix;
    look.uniforms.uToWorld!.value = camera.matrixWorld;
    look.uniforms.tSunShadow!.value = shadow?.map?.depthTexture ?? null;
    look.uniforms.uSunShadow!.value = shadow?.map ? shadow.intensity : 0;
    if (shadow) look.uniforms.uSunMatrix!.value = shadow.matrix;
    compose.uniforms.tDiffuse!.value = readBuffer.texture;
    if (scene.fog instanceof Fog)
      compose.uniforms.uFogColor!.value.copy(scene.fog.color).multiplyScalar(FOG_LIGHT);
    if (sun) compose.uniforms.uSunColor!.value.copy(sun.color).multiplyScalar(sun.intensity * SUN_LIGHT);

    quad.material = look;
    renderer.setRenderTarget(this.air);
    quad.render(renderer);
    quad.material = compose;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    quad.render(renderer);
  }

  override dispose() {
    this.air.dispose();
    this.look.dispose();
    this.compose.dispose();
    this.quad.dispose();
  }
}
