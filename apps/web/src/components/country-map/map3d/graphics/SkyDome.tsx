import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from 'three';
import { SKY_LIGHT } from './sky.js';
import { NOISE, NOISE_UNIFORMS } from './noise.js';

const INTENSITY = 0.3;

const DOME_VERTEX = /* glsl */ `
varying vec3 vWay;
void main() {
  vWay = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const DOME_FRAGMENT = /* glsl */ `
varying vec3 vWay;
${NOISE}
${SKY_LIGHT}
void main() {
  vec3 way = normalize(vWay);
  vec3 sky = mix(vec3(0.62, 0.7, 0.76), vec3(0.14, 0.29, 0.56), smoothstep(0.0, 0.7, way.y));
  float cloud = smoothstep(0.5, 0.72, fbm(way.xz / max(way.y, 0.08) * 1.4)) * smoothstep(0.04, 0.3, way.y);
  sky = mix(sky, vec3(0.92, 0.93, 0.95), cloud * 0.7);
  sky += vec3(1.0, 0.86, 0.64) * (pow(max(dot(way, SUN), 0.0), 220.0) * 14.0 + pow(max(dot(way, SUN), 0.0), 12.0) * 0.3);
  vec3 land = vec3(0.13, 0.12, 0.085);
  gl_FragColor = vec4(mix(land, sky, smoothstep(-0.06, 0.03, way.y)), 1.0);
}
`;

/** The sky that glass, metal and wet ground reflect: painted once, then only read. */
export function SkyDome() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const material = new ShaderMaterial({
      vertexShader: DOME_VERTEX,
      fragmentShader: DOME_FRAGMENT,
      uniforms: { uTime: { value: 0 }, uClouds: { value: 0 }, ...NOISE_UNIFORMS },
      side: BackSide,
    });
    const geometry = new SphereGeometry(10, 32, 24);
    const generator = new PMREMGenerator(gl);
    const painted = generator.fromScene(new Scene().add(new Mesh(geometry, material)));
    material.dispose();
    geometry.dispose();
    generator.dispose();
    Object.assign(scene, { environment: painted.texture, environmentIntensity: INTENSITY });
    invalidate();
    return () => {
      Object.assign(scene, { environment: null });
      painted.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}
