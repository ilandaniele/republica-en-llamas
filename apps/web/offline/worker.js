const { version, shell } = __BUILD__;

const SHELL_CACHE = `shell-${version}`;
const MEDIA_CACHE = 'media-v1';
const ART_PATHS = ['/illustrations/', '/scenes/'];
const MEDIA_PATHS = [...ART_PATHS, '/models/'];
const DUSK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9" preserveAspectRatio="none">
<path fill="#14213f" d="M0 0h16v9H0z"/><path fill="#2b2a5c" d="M0 3h16v6H0z"/>
<path fill="#5b3468" d="M0 5h16v4H0z"/><path fill="#a34a5c" d="M0 7h16v2H0z"/></svg>`;

const findSaved = async (cacheName, request) => {
  const cache = await caches.open(cacheName);
  return cache.match(request, { ignoreVary: true });
};

const isArt = ({ url }) => ART_PATHS.some((path) => new URL(url).pathname.startsWith(path));
const duskArt = () => new Response(DUSK, { headers: { 'content-type': 'image/svg+xml' } });

/** Pictures and models have no hash in their name, so the saved copy is shown and renewed for next time. */
async function mediaResponse(event) {
  const saved = await findSaved(MEDIA_CACHE, event.request);
  const renewed = fetch(event.request).then(async (response) => {
    if (response.ok) await (await caches.open(MEDIA_CACHE)).put(event.request, response.clone());
    return response;
  });
  if (!saved) return isArt(event.request) ? renewed.catch(duskArt) : renewed;
  event.waitUntil(renewed.catch(() => undefined));
  return saved;
}

async function pageResponse(request) {
  try {
    return await fetch(request);
  } catch {
    return (await findSaved(SHELL_CACHE, '/')) ?? Response.error();
  }
}

async function shellResponse(request) {
  return (await findSaved(SHELL_CACHE, request)) ?? fetch(request);
}

/** The map is large and never changes under the same name: it is saved the first time it is opened. */
async function packResponse(request) {
  const saved = await findSaved(SHELL_CACHE, request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await (await caches.open(SHELL_CACHE)).put(request, response.clone());
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(shell)));
});

self.addEventListener('activate', (event) => {
  const dropOldShells = caches
    .keys()
    .then((names) =>
      Promise.all(
        names
          .filter((name) => name.startsWith('shell-') && name !== SHELL_CACHE)
          .map((name) => caches.delete(name)),
      ),
    );
  event.waitUntil(dropOldShells.then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin || pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') event.respondWith(pageResponse(request));
  else if (shell.includes(pathname)) event.respondWith(shellResponse(request));
  else if (pathname.endsWith('.pack')) event.respondWith(packResponse(request));
  else if (MEDIA_PATHS.some((path) => pathname.startsWith(path))) event.respondWith(mediaResponse(event));
});
