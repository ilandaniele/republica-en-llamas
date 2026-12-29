import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Plugin } from 'vite';

/** What the game cannot be played without; the other illustrations, the map and its models are saved as they are seen. */
const SHELL_FOLDERS = ['fonts', 'icons', 'textures'];
const SHELL_ART = /^(portrait|char|cr)_/;
const SHELL_FILES = ['/', '/favicon.svg', '/manifest.webmanifest'];

export function offlineWorker(): Plugin {
  let publicDir = '';
  return {
    name: 'offline-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle).filter(
        (file) => file.startsWith('assets/') && !file.endsWith('.pack'),
      );
      const filesIn = (folder: string) =>
        readdirSync(join(publicDir, folder)).map((file) => `${folder}/${file}`);
      const art = filesIn('illustrations').filter((file) => SHELL_ART.test(basename(file)));
      const copied = [...SHELL_FOLDERS.flatMap(filesIn), ...art];
      const shell = [...SHELL_FILES, ...[...built, ...copied].sort().map((file) => `/${file}`)];
      const hash = createHash('sha256').update(shell.join('\n'));
      copied.forEach((file) => hash.update(readFileSync(join(publicDir, file))));
      const page = bundle['index.html'];
      if (page?.type === 'asset') hash.update(page.source);
      const build = JSON.stringify({ version: hash.digest('hex').slice(0, 12), shell });
      const template = readFileSync(join(import.meta.dirname, 'worker.js'), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('__BUILD__', () => build) });
    },
  };
}
