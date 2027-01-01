import {
  AdditiveBlending,
  NoBlending,
  RGBFormat,
  ShaderMaterial,
  UnsignedInt101111Type,
  Vector2,
  WebGLRenderTarget,
} from 'three';
import type { Texture, WebGLRenderer } from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { SCREEN_VERTEX } from './atmosphereShaders.js';

/** Each one is half the size of the one before and spreads the light twice as far. */
const SIZES = 6;

/** Light brighter than white in half the memory of half floats: moving it is what slows down integrated cards. */
export const LIGHT_COLOR = { type: UnsignedInt101111Type, format: RGBFormat, depthBuffer: false } as const;

/** Only what is brighter than sunlit ground glows: fire, blasts and the sun on the water. */
const BRIGHT_FRAGMENT = /* glsl */ `
uniform sampler2D tDiffuse;
varying vec2 vUv;
void main() {
  vec3 color = texture2D(tDiffuse, vUv).rgb;
  gl_FragColor = vec4(color * smoothstep(1.0, 1.01, dot(color, vec3(0.2126, 0.7152, 0.0722))), 1.0);
}
`;

const SHRINK_FRAGMENT = /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 sum = texture2D(tDiffuse, vUv).rgb * 4.0;
  sum += texture2D(tDiffuse, vUv + uTexel).rgb + texture2D(tDiffuse, vUv - uTexel).rgb;
  sum += texture2D(tDiffuse, vUv + uTexel * vec2(1.0, -1.0)).rgb + texture2D(tDiffuse, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  gl_FragColor = vec4(sum / 8.0, 1.0);
}
`;

const SPREAD_FRAGMENT = /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 sum = vec3(0.0);
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++)
      sum += texture2D(tDiffuse, vUv + vec2(x, y) * uTexel).rgb * float((2 - abs(x)) * (2 - abs(y)));
  gl_FragColor = vec4(sum / 16.0, 1.0);
}
`;

const material = (fragmentShader: string, adds = false) =>
  new ShaderMaterial({
    vertexShader: SCREEN_VERTEX,
    fragmentShader,
    blending: adds ? AdditiveBlending : NoBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: { tDiffuse: { value: null }, uTexel: { value: new Vector2() } },
  });

/** The light around whatever shines, added up in ever smaller pictures. */
export class GlowPass extends Pass {
  private readonly sizes = Array.from({ length: SIZES }, () => new WebGLRenderTarget(1, 1, LIGHT_COLOR));
  private readonly bright = material(BRIGHT_FRAGMENT);
  private readonly shrink = material(SHRINK_FRAGMENT);
  private readonly spread = material(SPREAD_FRAGMENT, true);
  private readonly quad = new FullScreenQuad();

  constructor() {
    super();
    this.needsSwap = false;
  }

  get texture(): Texture {
    return this.sizes[0]!.texture;
  }

  override setSize(width: number, height: number) {
    this.sizes.forEach((target, index) => {
      const share = 2 ** (index + 1);
      target.setSize(Math.ceil(width / share), Math.ceil(height / share));
    });
  }

  override render(renderer: WebGLRenderer, _write: WebGLRenderTarget, readBuffer: WebGLRenderTarget) {
    const { sizes } = this;
    const draw = (look: ShaderMaterial, from: WebGLRenderTarget, to: WebGLRenderTarget) => {
      look.uniforms.tDiffuse!.value = from.texture;
      look.uniforms.uTexel!.value.set(1 / from.width, 1 / from.height);
      this.quad.material = look;
      renderer.setRenderTarget(to);
      this.quad.render(renderer);
    };
    draw(this.bright, readBuffer, sizes[0]!);
    for (let i = 1; i < SIZES; i++) draw(this.shrink, sizes[i - 1]!, sizes[i]!);
    for (let i = SIZES - 1; i > 0; i--) draw(this.spread, sizes[i]!, sizes[i - 1]!);
  }

  override dispose() {
    this.sizes.forEach((target) => target.dispose());
    [this.bright, this.shrink, this.spread].forEach((look) => look.dispose());
    this.quad.dispose();
  }
}
