import packUrl from 'virtual:map-pack';
import { openBox } from './box.js';
import type { Box } from './box.js';

async function download(url: string): Promise<Box> {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Map pack: ${response.status}`);
  const plain = response.body.pipeThrough(new DecompressionStream('gzip'));
  return openBox(await new Response(plain).arrayBuffer());
}

let pending: Promise<Box | null> | null = null;

/** The models and the finished land in one download, or null where each has to be fetched or built on its own. */
export function loadMapPack(): Promise<Box | null> {
  pending ??=
    packUrl && 'DecompressionStream' in window ? download(packUrl).catch(() => null) : Promise.resolve(null);
  return pending;
}
