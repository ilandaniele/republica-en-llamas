import { Color, Fog, Matrix4, NoBlending, RawShaderMaterial, Vector2 } from 'three';
import type {
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { FILM_FRAGMENT, FILM_VERTEX } from './atmosphereShaders.js';
import { SUN_NAME } from './sky.js';

/** Share of the haze and of the sun that the fog shows. */
const FOG_LIGHT = 0.8;
const SUN_LIGHT = 0.3;

/** Lays air and glow over the scene and develops it with film tones, all in one drawing: each full screen costs. */
export class FilmPass extends Pass {
  private readonly film: RawShaderMaterial;
  private readonly quad: FullScreenQuad;

  constructor(
    private readonly scene: Scene,
    private readonly camera: PerspectiveCamera,
    air: Texture,
    glow: Texture,
  ) {
    super();
    // Only the second target of the composer has depth: the scene must be drawn in it every time.
    this.needsSwap = false;
    this.film = new RawShaderMaterial({
      vertexShader: FILM_VERTEX,
      fragmentShader: FILM_FRAGMENT,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: null },
        tAir: { value: air },
        tGlow: { value: glow },
        uFromClip: { value: new Matrix4() },
        uTexel: { value: new Vector2() },
        uFogColor: { value: new Color() },
        uSunColor: { value: new Color() },
        toneMappingExposure: { value: 1 },
      },
    });
    this.quad = new FullScreenQuad(this.film);
  }

  override render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget) {
    const { scene, camera } = this;
    const { uniforms } = this.film;
    const { width, height } = uniforms.tAir!.value.image;
    uniforms.tDiffuse!.value = readBuffer.texture;
    uniforms.tDepth!.value = readBuffer.depthTexture;
    uniforms.uTexel!.value.set(1 / width, 1 / height);
    uniforms.uFromClip!.value.copy(camera.projectionMatrixInverse);
    uniforms.toneMappingExposure!.value = renderer.toneMappingExposure;
    if (scene.fog instanceof Fog) uniforms.uFogColor!.value.copy(scene.fog.color).multiplyScalar(FOG_LIGHT);
    const sun = scene.getObjectByName(SUN_NAME) as DirectionalLight | undefined;
    if (sun) uniforms.uSunColor!.value.copy(sun.color).multiplyScalar(sun.intensity * SUN_LIGHT);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }

  override dispose() {
    this.film.dispose();
    this.quad.dispose();
  }
}
