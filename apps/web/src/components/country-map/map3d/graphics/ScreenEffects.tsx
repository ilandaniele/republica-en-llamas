import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DepthTexture, WebGLRenderTarget } from 'three';
import type { PerspectiveCamera } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { AtmospherePass } from './AtmospherePass.js';
import { compilePasses } from './compile.js';
import { FilmPass } from './FilmPass.js';
import { GlowPass, LIGHT_COLOR } from './GlowPass.js';
import { MAX_PIXEL_RATIO } from './quality.js';
import { useSharpness } from './useSharpness.js';

const SMOOTH_EDGES = 4;
/** After every other frame callback, which is also what tells the canvas not to draw by itself. */
const LAST = 1;

/** Draws the scene through the screen effects: folds, fog, light shafts, glow and film tones. */
export default function ScreenEffects() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const composer = useMemo(() => {
    const flat = new WebGLRenderTarget(1, 1, LIGHT_COLOR);
    const made = new EffectComposer(gl, flat);
    // The scene is drawn in the second target, and the last pass takes it from there to the screen.
    Object.assign(made.renderTarget2, {
      samples: SMOOTH_EDGES,
      depthBuffer: true,
      depthTexture: new DepthTexture(1, 1),
    });
    made.addPass(new RenderPass(scene, camera));
    const [air, glow] = [new AtmospherePass(scene, camera), new GlowPass()];
    [air, glow, new FilmPass(scene, camera, air.texture, glow.texture)].forEach((pass) => made.addPass(pass));
    compilePasses(gl, made.passes, camera);
    return made;
  }, [gl, scene, camera]);

  useEffect(
    () => () => {
      composer.passes.forEach((pass) => pass.dispose());
      composer.dispose();
    },
    [composer],
  );
  const ratio = Math.min(dpr, MAX_PIXEL_RATIO.high);
  useEffect(() => {
    composer.setPixelRatio(ratio);
    composer.setSize(size.width, size.height);
  }, [composer, ratio, size]);
  useSharpness(ratio, (current) => composer.setPixelRatio(current));

  useFrame((_, delta) => composer.render(delta), LAST);
  return null;
}
