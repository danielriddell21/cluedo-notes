// Network first so updates arrive straight away; cache is the offline fallback.
const CACHE = 'cluedo-notes-v1';
const FONTS = 'cluedo-notes-fonts-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700;800&family=Limelight&display=swap';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cluedo-notes-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(warmFonts));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(font(e.request));
  if (url.origin !== location.origin) return;
  // Pages skip the HTTP cache (GitHub Pages sends max-age=600), so a Home Screen launch gets a release at once.
  const nav = e.request.mode === 'navigate';
  const key = nav ? new URL('./', location.href).href : e.request;
  e.respondWith(netFirst(e, key, nav));
});

async function netFirst(e, key, nav) {
  try {
    const r = await fetch(e.request, nav ? { cache: 'no-cache' } : undefined);
    if (r.ok && r.type === 'basic') {
      const copy = r.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)));
    }
    return r;
  } catch {
    return (await caches.match(key)) || caches.match('index.html');
  }
}

// Fonts never change at the same address: keep the first copy.
async function font(req) {
  const hit = await caches.match(req, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) {
    const copy = r.clone();
    caches.open(FONTS).then(c => c.put(req, copy)).catch(() => { /* storage full: the font still loads */ });
  }
  return r;
}

// The first visit loads its fonts before this worker takes over, so fetch them again for offline use.
async function warmFonts() {
  try {
    const css = await (await font(new Request(FONT_CSS, { mode: 'cors' }))).clone().text();
    await Promise.all([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => font(new Request(m[1], { mode: 'cors' }))));
  } catch { /* offline or blocked: the page falls back to system fonts */ }
}
