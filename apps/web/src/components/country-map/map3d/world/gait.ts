import { MeshStandardMaterial, Vector2, Vector4 } from 'three';
import type { WebGLProgramParametersWithUniforms } from 'three';
import { weathered } from '../graphics/surface.js';

/** Angles of a figure's limbs as it was modelled, forwards from hanging straight; its right side comes first. */
interface Stance {
  legs: readonly [number, number];
  arms: readonly [number, number];
  /** 1 for an arm that swings, 0 for one that is raised. */
  swings: readonly [number, number];
}

const STANCES = {
  hero: { legs: [0.23, -0.36], arms: [-0.24, 0.34], swings: [1, 1] },
  hero_president: { legs: [0, 0], arms: [0, 0], swings: [1, 0] },
  hero_rebel: { legs: [0, 0], arms: [0, 0], swings: [1, 0] },
} as const satisfies Record<string, Stance>;
export type Walker = keyof typeof STANCES;
export const isWalker = (model: string): model is Walker => model in STANCES;

/** World units a figure of scale 1 covers with a pair of steps, and the most pairs it takes in a second. */
const STRIDE = 0.078;
const QUICKEST = 2.3;
/** Seconds it takes to break into a walk or to stop. */
const SETTLE = 0.16;

const LIMBS = /* glsl */ `
uniform vec4 stanceLimbs;
uniform vec2 stanceSwings;
uniform vec2 gait;
const float HIP = 0.0412;
const float KNEE = 0.0222;
const float SHOULDER = 0.0655;
const float HANDS = 0.0333;
void turnLimb(inout vec3 place, inout vec3 facing, float pivot, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  mat2 turn = mat2(c, -s, s, c);
  place.y -= pivot;
  place.yz = turn * place.yz;
  place.y += pivot;
  facing.yz = turn * facing.yz;
}
void walk(inout vec3 place, inout vec3 facing) {
  if (gait.y <= 0.0) return;
  bool isRight = place.x > 0.0;
  float beat = gait.x + (isRight ? 0.0 : 3.14159265);
  float swing = sin(beat);
  // Hands touch the trousers: the color of the skin tells them apart.
  bool isHand = abs(place.x) > 0.0073 && place.y < HIP + 0.004 && color.r > max(0.15, color.b * 1.5);
  float beside = isHand ? 1.0 : smoothstep(0.0085, 0.0093, abs(place.x));
  beside *= smoothstep(HANDS - 0.001, HANDS, place.y);
  float arm = beside * (1.0 - smoothstep(SHOULDER - 0.006, SHOULDER, place.y));
  float leg = (1.0 - smoothstep(HIP - 0.006, HIP + 0.004, place.y)) * (1.0 - arm);
  float shin = (1.0 - smoothstep(KNEE - 0.003, KNEE + 0.003, place.y)) * leg;
  float legRest = isRight ? stanceLimbs.x : stanceLimbs.y;
  float armRest = isRight ? stanceLimbs.z : stanceLimbs.w;
  arm *= isRight ? stanceSwings.x : stanceSwings.y;
  turnLimb(place, facing, HIP, -legRest * leg * gait.y);
  turnLimb(place, facing, KNEE, -max(0.0, cos(beat)) * 0.85 * shin * gait.y);
  turnLimb(place, facing, HIP, swing * 0.46 * leg * gait.y);
  turnLimb(place, facing, SHOULDER, (-swing * 0.42 - armRest) * arm * gait.y);
  place.y += (abs(cos(gait.x)) - 0.7) * 0.0016 * gait.y;
}
`;

const underWalk = (shader: WebGLProgramParametersWithUniforms) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${LIMBS}`)
    .replace(
      '#include <beginnormal_vertex>',
      '#include <beginnormal_vertex>\nvec3 walked = position;\nwalk(walked, objectNormal);',
    )
    .replace('#include <begin_vertex>', 'vec3 transformed = walked;');
};

export interface Gait {
  material: MeshStandardMaterial;
  /** Takes the figure `distance` further along, or lets it come to a stop. */
  step: (distance: number, delta: number, scale: number) => void;
  /** Whether the legs are still on their way to a stop. */
  isMoving: () => boolean;
}

/** The material of a person who walks: arms and legs swing in the graphics card, at no cost while standing. */
export function gaitOf(walker: Walker): Gait {
  const { legs, arms, swings } = STANCES[walker];
  const gait = new Vector2(0, 0);
  const material = weathered(new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  const dress = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    dress.call(material, shader, renderer);
    Object.assign(shader.uniforms, {
      stanceLimbs: { value: new Vector4(...legs, ...arms) },
      stanceSwings: { value: new Vector2(...swings) },
      gait: { value: gait },
    });
    underWalk(shader);
  };
  material.customProgramCacheKey = () => 'walking';
  return {
    material,
    step: (distance, delta, scale) => {
      const pairs = Math.min(distance / (STRIDE * scale), QUICKEST * delta);
      gait.x = (gait.x + pairs * Math.PI * 2) % (Math.PI * 2);
      const change = delta / SETTLE;
      gait.y = distance > 0 ? Math.min(1, gait.y + change) : Math.max(0, gait.y - change);
    },
    isMoving: () => gait.y > 0,
  };
}
