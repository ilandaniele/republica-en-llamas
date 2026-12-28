import { BufferAttribute, Color, RingGeometry, Shape, ShapeGeometry } from 'three';
import type { BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RING } from '../../../../components/country-map/atlas/nationMarks.js';
import type { PinShape } from '../../../../components/country-map/atlas/nationMarks.js';

const EDGE_COLOR = '#0a101d';
const EDGE = 1.42;
const RING_EDGE = 0.22;

function painted(geometry: BufferGeometry, color: string): BufferGeometry {
  const { r, g, b } = new Color(color);
  const { count } = geometry.getAttribute('position');
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index++) colors.set([r, g, b], index * 3);
  return geometry.setAttribute('color', new BufferAttribute(colors, 3));
}

function polygon({ points }: PinShape, size: number): BufferGeometry {
  const shape = new Shape();
  points.forEach(([x, y], index) =>
    index ? shape.lineTo(x * size, y * size) : shape.moveTo(x * size, y * size),
  );
  return new ShapeGeometry(shape);
}

/** A flat pin with a dark edge that keeps it readable over snow and sand; painted from back to front. */
export function createPinGeometry(pin: PinShape): BufferGeometry {
  const layers = [painted(polygon(pin, EDGE), EDGE_COLOR), painted(polygon(pin, 1), pin.color)];
  if (pin.hasRing) {
    layers.unshift(
      painted(new RingGeometry(RING.inner - RING_EDGE, RING.outer + RING_EDGE, 32), EDGE_COLOR),
      painted(new RingGeometry(RING.inner, RING.outer, 32), pin.color),
    );
  }
  const merged = mergeGeometries(layers);
  layers.forEach((layer) => layer.dispose());
  return merged;
}
