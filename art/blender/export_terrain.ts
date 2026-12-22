/**
 * Dumps the conquest terrain raster for Blender: a little header then, per cell, elevation (m, float32),
 * land kind (uint8), tropical humidity (uint8), padding (uint16), longitude and latitude (float32).
 * Run: npx tsx art/blender/export_terrain.ts <out file>
 */
import { writeFileSync } from 'node:fs';
import { unproject } from '../../apps/web/src/components/country-map/map/geography.js';
import {
  DETAIL_BOUNDS,
  TERRAIN_BOUNDS,
  getTerrain,
} from '../../apps/web/src/components/country-map/map/terrain.js';
import { tropicalHumidity } from '../../apps/web/src/components/country-map/map/tropics.js';

const terrain = getTerrain();
const { cols, rows, land, elevation } = terrain;
const cells = cols * rows;
const RECORD = 16;
const step = TERRAIN_BOUNDS.width / cols;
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
  buffer.writeFloatLE(lon, offset + 8);
  buffer.writeFloatLE(lat, offset + 12);
}
writeFileSync(process.argv[2]!, buffer);
const { x, y, width, height } = DETAIL_BOUNDS;
const crop = [x, y, x + width, y + height].map(
  (edge, i) => (edge - (i % 2 ? TERRAIN_BOUNDS.y : TERRAIN_BOUNDS.x)) / step,
);
console.log(`TERRAIN ${cols}x${rows}, detail crop: ${crop.join(' ')}`);
