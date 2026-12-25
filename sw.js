/* SJBHS Portal service worker: network-first so updates show right away; the app shell and libraries are kept for offline use. */
const CACHE = 'attendly-v116';
const SHELL = ['./forms.css?v=1', './assets/fonts/bitter-700.woff', './assets/fonts/fira-400.woff', './assets/fonts/fira-500.woff', './assets/fonts/fira-600.woff', './assets/fonts/fira-700.woff', './', './index.html', './tailwind.css?v=2', './app.js?v=66a1f90e', './cn-audio.js?v=22f19430',
  './assets/0e3b2fbe06.jpg', './assets/24a14fff84.jpg', './assets/305e5fe11e.jpg', './assets/40d734cb8b.jpg', './assets/45cf484cbc.jpg', './assets/46d5c31217.jpg', './assets/4c4812a8e9.jpg', './assets/5168c585ed.jpg', './assets/743ac863c6.jpg', './assets/7d932b9049.jpg', './assets/87e4232854.jpg', './assets/8e0e3f140b.png', './assets/9116bfb2c7.jpg', './assets/a53acba008.jpg', './assets/a5f2447f90.jpg', './assets/bda948f2cf.jpg', './assets/bf9a4a5d4b.jpg', './assets/c037a8c47c.jpg', './assets/c75baade64.jpg', './assets/c812e24fb8.png', './assets/dcbe60d23f.jpg', './assets/e026a8aabb.png', './assets/e0e06dbdfb.jpg', './assets/f5ad05f714.jpg', './assets/f8b58d718f.jpg', './assets/fb39537781.jpg', './assets/fd90341bfa.jpg'];
// Libraries the page needs. They are saved on install so the portal still has its styling, icons and scanner in airplane mode.
const LIBS = [
  'https://cdn.jsdelivr.net/npm/lucide@0.453.0/dist/umd/lucide.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js',
];
// Video packs: saved at install so the tutorials work offline right after the first visit.
const PACKS = [];
const OFFLINE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title><body style="font-family:system-ui;padding:2rem;text-align:center"><h2>You are offline</h2><p>Open the portal once while online so it can be saved on this phone, then it works offline.</p><button onclick="location.reload()" style="padding:.6rem 1rem;font-size:1rem">Try again</button>';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))); await Promise.all(LIBS.map(async (u) => { try { const r = await fetch(new Request(u, { mode: 'no-cors' })); await c.put(u, r); } catch (e) {} })); await Promise.all(PACKS.map(async (u) => { try { if (!(await c.match(u))) await c.add(new Request(u)); } catch (e) {} })); })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
async function shell() { return (await caches.match('./index.html', { ignoreSearch: true })) || (await caches.match('./', { ignoreSearch: true })); }
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/\.mp4$/i.test(new URL(req.url).pathname) || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.pathname.includes('/auth/')) return;
  // Pictures and versioned program files (?v=...) never change under the same address, so use the saved copy first.
  if (url.origin === location.origin && (url.pathname.includes('/assets/') || (/\/(app|cn-audio)\.js$/.test(url.pathname) && url.search))) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; })));
    return;
  }
  e.respondWith((async () => {
    const nav = req.mode === 'navigate';
    try {
      const fresh = await fetch(req, { cache: 'no-cache' });
      const ok = fresh && (fresh.ok || fresh.type === 'opaque');
      if (nav && fresh && !ok) { const home = await shell(); if (home) return home; }
      if (ok && (url.origin === location.origin || /cdn|unpkg|jsdelivr|cloudflare|fonts|gstatic|googleapis/.test(url.hostname))) {
        const c = await caches.open(CACHE);
        c.put(req, fresh.clone()).catch(() => {});
        if (nav) { c.put('./index.html', fresh.clone()).catch(() => {}); }
      }
      return fresh;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (nav) { const home = await shell(); return home || new Response(OFFLINE, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
