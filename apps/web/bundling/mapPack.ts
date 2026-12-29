import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { runnerImport } from 'vite';
import type { Plugin } from 'vite';

const NAME = 'virtual:map-pack';
const RESOLVED = `\0${NAME}`;
const BUILDER = fileURLToPath(new URL('../src/components/country-map/map3d/pack/build.ts', import.meta.url));

/** Puts the models and the land of the 3D map, already built, in one compressed file. */
export function mapPack(): Plugin {
  let isBuild = false;
  let models = '';
  return {
    name: 'map-pack',
    configResolved(config) {
      isBuild = config.command === 'build';
      models = join(config.publicDir, 'models');
    },
    resolveId: (id) => (id === NAME ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return;
      if (!isBuild) return 'export default null;';
      const files = readdirSync(models).filter((file) => file.endsWith('.glb'));
      const builder =
        await runnerImport<typeof import('../src/components/country-map/map3d/pack/build.js')>(BUILDER);
      const pack = builder.module.buildMapPack(
        new Map(files.map((file) => [basename(file, '.glb'), readFileSync(join(models, file))])),
      );
      const source = gzipSync(pack, { level: 9 });
      const hash = createHash('sha256').update(pack).digest('hex').slice(0, 12);
      const fileName = `assets/map-${hash}.pack`;
      this.emitFile({ type: 'asset', fileName, source });
      return `export default ${JSON.stringify(`/${fileName}`)};`;
    },
  };
}
