/**
 * Dumps the conquest terrain raster for Blender: a little header then, per cell, elevation (m, float32),
 * land kind (uint8), tropical humidity (uint8), distance to the nearest river (1/64 map units, uint16),
 * longitude and latitude (float32).
 * Run: npx tsx art/blender/export_terrain.ts <out file>
 */
import { writeFileSync } from 'node:fs';
import { RIVERS, unproject } from '../../apps/web/src/components/country-map/map/geography.js';
import {
  DETAIL_BOUNDS,
  TERRAIN_BOUNDS,
  getTerrain,
} from '../../apps/web/src/components/country-map/map/terrain.js';
import { tropicalHumidity } from '../../apps/web/src/components/country-map/map/tropics.js';

const RIVER_REACH = 24;

/** Distance from every cell near a river to it, in map units; far cells keep a large number. */
function distanceToRivers(): Float32Array {
  const distance = new Float32Array(cells).fill(1000);
  for (const { points } of RIVERS) {
    for (let k = 1; k < points.length; k++) {
      const [[ax, ay], [bx, by]] = [points[k - 1]!, points[k]!];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      for (let along = 0; along <= length; along += step / 2) {
        const x = ax + ((bx - ax) * along) / length;
        const y = ay + ((by - ay) * along) / length;
        const column = Math.floor((x - TERRAIN_BOUNDS.x) / step);
        const row = Math.floor((y - TERRAIN_BOUNDS.y) / step);
        const reach = RIVER_REACH / step;
        for (let r = Math.max(0, row - reach); r <= Math.min(rows - 1, row + reach); r++) {
          for (let c = Math.max(0, column - reach); c <= Math.min(cols - 1, column + reach); c++) {
            const dx = TERRAIN_BOUNDS.x + (c + 0.5) * step - x;
            const dy = TERRAIN_BOUNDS.y + (r + 0.5) * step - y;
            const i = r * cols + c;
            distance[i] = Math.min(distance[i]!, Math.hypot(dx, dy));
          }
        }
      }
    }
  }
  return distance;
}

const terrain = getTerrain();
const { cols, rows, land, elevation } = terrain;
const cells = cols * rows;
const RECORD = 16;
const step = TERRAIN_BOUNDS.width / cols;
const riverDistance = distanceToRivers();
const buffer = Buffer.alloc(8 + cells * RECORD);
buffer.writeUInt32LE(cols, 0);
buffer.writeUInt32LE(rows, 4);
for (let i = 0; i < cells; i++) {
  const offset = 8 + i * RECORD;
  buffer.writeFloatLE(elevation[i]!, offset);
  buffer.writeUInt8(land[i]!, offset + 4);
  const [lon, lat] = unproject(
    TERRAIN_BOUNDS.x + ((i % cols) + 0.5) * step,
    TERRAIN_BOUNDS.y + (Math.floor(i / cols) + 0.5) * step,
  );
  buffer.writeUInt8(Math.round(tropicalHumidity(lon, lat) * 255), offset + 5);
  buffer.writeUInt16LE(Math.min(65535, Math.round(riverDistance[i]! * 64)), offset + 6);
  buffer.writeFloatLE(lon, offset + 8);
  buffer.writeFloatLE(lat, offset + 12);
}
writeFileSync(process.argv[2]!, buffer);
const { x, y, width, height } = DETAIL_BOUNDS;
const crop = [x, y, x + width, y + height].map(
  (edge, i) => (edge - (i % 2 ? TERRAIN_BOUNDS.y : TERRAIN_BOUNDS.x)) / step,
);
console.log(`TERRAIN ${cols}x${rows}, detail crop: ${crop.join(' ')}`);
