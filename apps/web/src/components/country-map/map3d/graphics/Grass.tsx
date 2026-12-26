import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { DataTexture, InstancedMesh, Matrix4 } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { clearings } from '../groundMarks.js';
import { useMapModels } from '../models.js';
import type { ReliefUniforms } from '../relief.js';
import { useDisposable } from '../resources.js';
import { foliageMaterial } from './foliage.js';
import { PATCH, PATCH_TUFTS, growPatch } from './grassField.js';

/** Squares of grass to each side of what the camera looks at. */
const REACH = 4;
const PATCHES = (REACH * 2 + 1) ** 2;
/** From farther than this a tuft is under a pixel. */
const SEEN_FROM = 1.15;
/** New squares sown in one frame, so walking the camera never stutters. */
const SOWN_PER_FRAME = 3;
const KEPT = PATCHES * 4;

/** Grass is as tall as it can be seen, and takes the colour of the ground it grows from. */
const GROUND_COLOR = /* glsl */ `
#include <color_fragment>
vec2 grownAt = ((vPlace.xz - uReliefRect.xy) * uReliefRect.zw - uDetailRect.xy) * uDetailRect.zw;
vec3 soil = texture2D(uDetail, grownAt).rgb;
// Nothing green comes through the snow.
if (min(soil.r, soil.b) > 0.2) discard;
diffuseColor.rgb *= soil * vec3(3.9, 4.3, 3.6);
`;
const FADE = /* glsl */ `
vec4 stands = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
transformed *= 1.0 - smoothstep(0.75, 1.25, distance(cameraPosition, stands.xyz));
`;

/** One tuft copied by the thousand around the place the camera looks at. */
export function Grass({ relief, marks }: { relief: ReliefUniforms; marks: DataTexture }) {
  const models = useMapModels();
  const mesh = useRef<InstancedMesh>(null);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const invalidate = useThree((state) => state.invalidate);
  const isCleared = useMemo(() => clearings(marks), [marks]);
  const patches = useRef(new Map<string, Matrix4[]>());
  const drawn = useRef('');
  const material = useDisposable(
    useMemo(
      () =>
        foliageMaterial('grass', (shader) => {
          const { uReliefRect, uDetailRect, uDetail } = relief;
          Object.assign(shader.uniforms, { uReliefRect, uDetailRect, uDetail });
          shader.vertexShader = shader.vertexShader.replace(
            '#include <project_vertex>',
            `${FADE}\n#include <project_vertex>`,
          );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              'varying vec3 vPlace;',
              'varying vec3 vPlace;\nuniform vec4 uReliefRect;\nuniform vec4 uDetailRect;\nuniform sampler2D uDetail;',
            )
            .replace('#include <color_fragment>', GROUND_COLOR);
        }),
      [relief],
    ),
  );

  useFrame(({ camera }) => {
    const field = mesh.current;
    if (!field || !controls) return;
    field.visible = camera.position.distanceTo(controls.target) < SEEN_FROM;
    if (!field.visible) return;
    const [column, row] = [controls.target.x, controls.target.z].map((value) => Math.floor(value / PATCH));
    const grown = patches.current;
    let sown = 0;
    const around: Matrix4[][] = [];
    for (let i = 0; i < PATCHES; i++) {
      const [c, r] = [
        column! - REACH + (i % (REACH * 2 + 1)),
        row! - REACH + Math.floor(i / (REACH * 2 + 1)),
      ];
      const key = `${c},${r}`;
      if (!grown.has(key) && sown < SOWN_PER_FRAME) {
        grown.set(key, growPatch(c, r, isCleared));
        sown++;
      }
      around.push(grown.get(key) ?? []);
    }
    const state = `${column},${row},${around.filter(({ length }) => length).length}`;
    if (sown > 0) invalidate();
    if (state === drawn.current) return;
    drawn.current = state;
    if (grown.size > KEPT) grown.clear();
    field.count = 0;
    for (const patch of around) for (const matrix of patch) field.setMatrixAt(field.count++, matrix);
    field.instanceMatrix.needsUpdate = true;
  });

  if (!models) return null;
  return (
    <instancedMesh
      ref={mesh}
      args={[models.geometry.tuft, material, PATCHES * PATCH_TUFTS]}
      dispose={null}
      frustumCulled={false}
      receiveShadow
      raycast={() => null}
    />
  );
}
