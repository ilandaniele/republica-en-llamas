import { Material, Mesh, PlaneGeometry, Scene, WebGLRenderTarget } from 'three';
import type { Camera, WebGLRenderer } from 'three';
import type { Pass } from 'three/examples/jsm/postprocessing/Pass.js';

/** Compiles what the screen effects draw through: those shaders differ from the ones that draw to the screen. */
export async function compileForEffects(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const target = new WebGLRenderTarget(1, 1);
  gl.setRenderTarget(target);
  const compiled = gl.compileAsync(scene, camera);
  gl.setRenderTarget(null);
  await compiled;
  target.dispose();
}

const materialsOf = (pass: Pass): Material[] =>
  Object.values(pass)
    .flat()
    .filter((value): value is Material => value instanceof Material);

/** Starts on the shaders of the effects themselves, which no object of the scene wears. */
export function compilePasses(gl: WebGLRenderer, passes: readonly Pass[], camera: Camera) {
  const screen = new PlaneGeometry(2, 2);
  const scene = new Scene();
  scene.add(...passes.flatMap(materialsOf).map((material) => new Mesh(screen, material)));
  void compileForEffects(gl, scene, camera).finally(() => screen.dispose());
}
