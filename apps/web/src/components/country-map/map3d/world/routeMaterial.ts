import { MeshBasicMaterial } from 'three';
import type { WebGLProgramParametersWithUniforms } from 'three';

/** Arrowheads that point the way on a dark band, over a `ribbonGeometry`. */
export function routeMaterial(color: string, opacity: number): MeshBasicMaterial {
  const material = new MeshBasicMaterial({
    color,
    opacity,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 along;\nvarying vec2 vAlong;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = along;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vAlong;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float aside = abs(vAlong.x);
float way = (vAlong.y + aside * 1.1) / 3.6;
float soft = clamp(fwidth(way), 0.02, 0.5);
float step = fract(way);
float arrow = smoothstep(0.0, soft, step) * (1.0 - smoothstep(0.55, 0.55 + soft, step)) * (1.0 - smoothstep(0.72, 0.9, aside));
diffuseColor.rgb = mix(vec3(0.02, 0.05, 0.1), diffuseColor.rgb, mix(arrow, 0.6, smoothstep(0.25, 0.5, soft)));
diffuseColor.a *= mix(0.55, 1.0, arrow);`,
      );
  };
  material.customProgramCacheKey = () => 'route';
  return material;
}
