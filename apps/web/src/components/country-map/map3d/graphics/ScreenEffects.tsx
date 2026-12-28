import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DepthTexture, HalfFloatType, Vector2, WebGLRenderTarget } from 'three';
import type { PerspectiveCamera } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AtmospherePass } from './AtmospherePass.js';
import { compilePasses } from './compile.js';
import { MAX_PIXEL_RATIO } from './quality.js';
import { useSharpness } from './useSharpness.js';

const SMOOTH_EDGES = 4;
/** Only what is brighter than sunlit ground glows: fire, blasts and the sun on the water. */
const BLOOM = { strength: 0.32, radius: 0.55, threshold: 1 } as const;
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
    const flat = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
    const made = new EffectComposer(gl, flat);
    // The scene is always drawn in the second target; the first one only takes full-screen effects.
    Object.assign(made.renderTarget2, {
      samples: SMOOTH_EDGES,
      depthBuffer: true,
      depthTexture: new DepthTexture(1, 1),
    });
    made.addPass(new RenderPass(scene, camera));
    made.addPass(new AtmospherePass(scene, camera));
    made.addPass(new UnrealBloomPass(new Vector2(1, 1), BLOOM.strength, BLOOM.radius, BLOOM.threshold));
    made.addPass(new OutputPass());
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
