import { beforeEach, describe, expect, it, vi } from 'vitest';
import template from '../../../offline/worker.js?raw';

const ORIGIN = 'https://game.test';

type Listener = (event: Record<string, unknown>) => void;
type Stored = Map<string, string>;

function startWorker(stores: Map<string, Stored>, fetchFile: (url: string) => Promise<Response>) {
  const listeners = new Map<string, Listener>();
  const pathOf = (request: Request | string) =>
    typeof request === 'string' ? request : new URL(request.url).pathname;
  const open = async (name: string) => {
    const store = stores.get(name) ?? new Map<string, string>();
    stores.set(name, store);
    return {
      addAll: async (paths: string[]) => paths.forEach((path) => store.set(path, `saved ${path}`)),
      match: async (request: Request | string) => {
        const body = store.get(pathOf(request));
        return body === undefined ? undefined : new Response(body);
      },
      put: async (request: Request, response: Response) => {
        store.set(pathOf(request), await response.text());
      },
    };
  };
  const caches = {
    open,
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
  };
  const self = {
    location: { origin: ORIGIN },
    clients: { claim: vi.fn() },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
  };
  const build = JSON.stringify({ version: 'new', shell: ['/', '/assets/game.js'] });
  new Function(
    'self',
    'caches',
    'fetch',
    template.replace('__BUILD__', () => build),
  )(self, caches, (request: Request) => fetchFile(new URL(request.url).pathname));

  const lifecycle = async (type: string) => {
    const waits: unknown[] = [];
    listeners.get(type)!({ waitUntil: (wait: unknown) => waits.push(wait) });
    await Promise.all(waits);
  };
  const request = async (path: string, { mode = 'no-cors', method = 'GET', origin = ORIGIN } = {}) => {
    const waits: unknown[] = [];
    let answer: Promise<Response> | undefined;
    listeners.get('fetch')!({
      request: { url: `${origin}${path}`, mode, method },
      respondWith: (response: Promise<Response>) => (answer = response),
      waitUntil: (wait: unknown) => waits.push(wait),
    });
    const body = answer && (await (await answer).text());
    await Promise.all(waits);
    return body;
  };
  return { lifecycle, request };
}

const online = async (path: string) => new Response(`network ${path}`);
const offline = async () => {
  throw new TypeError('Failed to fetch');
};

describe('offline worker', () => {
  let stores: Map<string, Stored>;
  beforeEach(() => {
    stores = new Map([
      ['shell-old', new Map()],
      ['media-v1', new Map()],
    ]);
  });

  it('saves the game on install and drops only older versions of it', async () => {
    const worker = startWorker(stores, online);
    await worker.lifecycle('install');
    await worker.lifecycle('activate');
    expect([...stores.keys()].sort()).toEqual(['media-v1', 'shell-new']);
  });

  it('opens any screen with the saved page without a connection, and the live one with it', async () => {
    await startWorker(stores, online).lifecycle('install');
    expect(await startWorker(stores, offline).request('/jugar', { mode: 'navigate' })).toBe('saved /');
    expect(await startWorker(stores, online).request('/jugar', { mode: 'navigate' })).toBe('network /jugar');
  });

  it('serves the code from the device', async () => {
    const worker = startWorker(stores, offline);
    await worker.lifecycle('install');
    expect(await worker.request('/assets/game.js')).toBe('saved /assets/game.js');
  });

  it('keeps pictures already seen', async () => {
    expect(await startWorker(stores, online).request('/illustrations/a.webp')).toBe(
      'network /illustrations/a.webp',
    );
    expect(await startWorker(stores, offline).request('/illustrations/a.webp')).toBe(
      'network /illustrations/a.webp',
    );
  });

  it('keeps the map from the first time it is opened until the next version', async () => {
    expect(await startWorker(stores, online).request('/assets/map-1.pack')).toBe(
      'network /assets/map-1.pack',
    );
    expect(await startWorker(stores, offline).request('/assets/map-1.pack')).toBe(
      'network /assets/map-1.pack',
    );
    expect(stores.get('shell-new')?.has('/assets/map-1.pack')).toBe(true);
  });

  it('paints a plain sky for a picture never seen, and fails for a model', async () => {
    const worker = startWorker(stores, offline);
    expect(await worker.request('/illustrations/new.webp')).toContain('<svg');
    expect(await worker.request('/scenes/new.webp')).toContain('<svg');
    await expect(worker.request('/models/new.glb')).rejects.toThrow('Failed to fetch');
  });

  it('never touches the API, other sites or writes', async () => {
    const worker = startWorker(stores, online);
    expect(await worker.request('/api/leaderboard')).toBeUndefined();
    expect(await worker.request('/api/store/withdraw', { mode: 'navigate' })).toBeUndefined();
    expect(await worker.request('/', { mode: 'navigate', method: 'POST' })).toBeUndefined();
    expect(await worker.request('/a.js', { origin: 'https://other.test' })).toBeUndefined();
  });
});
