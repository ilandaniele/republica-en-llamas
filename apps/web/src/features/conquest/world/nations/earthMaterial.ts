import { AdditiveBlending, BackSide, ShaderMaterial, Vector3 } from 'three';
import type { Texture } from 'three';

/** Where the light comes from, as seen by the camera: it travels along, so no country is left in the dark. */
const SUN = new Vector3(-0.62, 0.5, 0.6).normalize();

export const ATMOSPHERE_RADIUS = 1.16;

export const createEarthMaterial = (map: Texture): ShaderMaterial =>
  new ShaderMaterial({
    uniforms: { map: { value: map }, sun: { value: SUN } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        vUv = uv;
        vNormal = normalMatrix * normal;
        vView = -seen.xyz;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec3 sun;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 normal = normalize(vNormal);
        vec3 view = normalize(vView);
        vec3 ground = texture2D(map, vUv).rgb;
        float sea = smoothstep(0.0, 0.012, ground.b - ground.r * 1.3);
        ground += sea * vec3(0.004, 0.016, 0.038);
        float facing = dot(normal, sun);
        float light = mix(0.2, 1.75, smoothstep(-0.35, 0.95, facing));
        float rim = pow(1.0 - max(dot(normal, view), 0.0), 3.2);
        vec3 haze = vec3(0.2, 0.46, 0.86) * rim * mix(0.1, 0.7, smoothstep(-0.4, 0.8, facing));
        gl_FragColor = vec4(ground * light + haze, 1.0);
        #include <colorspace_fragment>
      }`,
  });

/** Glow of the air around the globe: how near each line of sight passes to the ground. */
export const createAtmosphereMaterial = (): ShaderMaterial =>
  new ShaderMaterial({
    uniforms: { sun: { value: SUN }, top: { value: ATMOSPHERE_RADIUS } },
    side: BackSide,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vSeen;
      varying vec3 vCentre;
      void main() {
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        vSeen = seen.xyz;
        vCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 sun;
      uniform float top;
      varying vec3 vSeen;
      varying vec3 vCentre;
      void main() {
        vec3 ray = normalize(vSeen);
        vec3 nearest = ray * dot(vCentre, ray) - vCentre;
        float height = length(nearest);
        float glow = pow(1.0 - smoothstep(0.985, top, height), 3.0);
        float lit = mix(0.08, 0.55, smoothstep(-0.7, 0.9, dot(nearest / height, sun)));
        gl_FragColor = vec4(vec3(0.24, 0.52, 0.95) * glow * lit, glow * lit);
        #include <colorspace_fragment>
      }`,
  });
