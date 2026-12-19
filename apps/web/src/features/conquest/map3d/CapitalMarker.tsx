import type { Vector3 } from 'three';

const STONE = '#f1ead8';
const SHAFT_HEIGHT = 0.5;

/** The Obelisco marks the capital and gives the tiny CABA block a target large enough to tap. */
export function CapitalMarker({ base }: { base: Vector3 }) {
  return (
    <group position={base}>
      <mesh position={[0, SHAFT_HEIGHT / 2, 0]}>
        <boxGeometry args={[0.05, SHAFT_HEIGHT, 0.05]} />
        <meshStandardMaterial color={STONE} roughness={0.7} />
      </mesh>
      <mesh position={[0, SHAFT_HEIGHT + 0.03, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.036, 0.06, 4]} />
        <meshStandardMaterial color={STONE} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 16]} />
        <meshStandardMaterial color="#0b1626" roughness={0.9} />
      </mesh>
    </group>
  );
}
