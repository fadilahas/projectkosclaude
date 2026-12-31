/* KosKu — service worker
 * Naikkan VERSION setiap kali index.html (atau file lain) berubah. */
'use strict';

const VERSION = '2.2.2-10';
const PRECACHE = 'kosku-precache-' + VERSION;
const RUNTIME = 'kosku-runtime-' + VERSION;
const RUNTIME_MAX = 60;

const SCOPE = new URL(self.registration.scope);
const at = (p) => new URL(p, SCOPE).href;
const INDEX_URL = at('index.html');
const OFFLINE_URL = at('offline.html');

// Wajib ada: kalau salah satu gagal diunduh, instalasi dibatalkan.
const REQUIRED = ['index.html', 'offline.html', 'manifest.webmanifest'].map(at);
// Opsional: kalau belum ada, instalasi tetap jalan.
const OPTIONAL = [
  'favicon.svg', 'favicon.png', 'favicon.ico', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png'
].map(at);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PRECACHE);
    const put = async (url) => {
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (!res.ok) throw new Error(url + ' → ' + res.status);
      await cache.put(url, res);
    };
    await Promise.all(REQUIRED.map(put));
    await Promise.all(OPTIONAL.map((u) => put(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([PRECACHE, RUNTIME]);
    const names = await caches.keys();
    await Promise.all(
      names.filter((n) => n.startsWith('kosku-') && !keep.has(n)).map((n) => caches.delete(n))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(onNavigate(event));
  } else {
    event.respondWith(onAsset(event));
  }
});

// Halaman: tampilkan cache dulu (cepat & offline), perbarui di latar belakang.
async function onNavigate(event) {
  const cache = await caches.open(PRECACHE);
  const path = new URL(event.request.url).pathname;
  const isShell = path === SCOPE.pathname || path === SCOPE.pathname + 'index.html';

  if (!isShell) {
    try { return await fetch(event.request); }
    catch (_) { return (await cache.match(OFFLINE_URL)) || Response.error(); }
  }

  const cached = await cache.match(INDEX_URL);
  const refresh = fetch(INDEX_URL, { cache: 'no-cache' })
    .then(async (res) => {
      if (res.ok) await cache.put(INDEX_URL, res.clone());
      return res;
    })
    .catch(() => null);

  if (cached) { event.waitUntil(refresh); return cached; }
  const fresh = await refresh;
  return fresh || (await cache.match(OFFLINE_URL)) || Response.error();
}

// File lain: precache dulu, lalu cache runtime (stale-while-revalidate).
async function onAsset(event) {
  const req = event.request;
  const pre = await caches.open(PRECACHE);
  const hit = await pre.match(req, { ignoreSearch: true });
  if (hit) return hit;

  const run = await caches.open(RUNTIME);
  const cached = await run.match(req);
  const net = fetch(req)
    .then((res) => {
      if (res.ok && res.type === 'basic') {
        event.waitUntil(run.put(req, res.clone()).then(() => trim(run, RUNTIME_MAX)));
      }
      return res;
    })
    .catch(() => null);

  if (cached) { event.waitUntil(net); return cached; }
  return (await net) || new Response('', { status: 504, statusText: 'Offline' });
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
