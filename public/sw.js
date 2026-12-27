// Keeps the app on the phone, so it opens without a connection and never runs with files from two versions.
// The page comes from the network first, so an update arrives straight away. Its style and script have a fingerprint in their name, put there
// by the build, so a file the phone already has is never fetched again, and a changed one has a new name.
const CACHE = 'cluedo-notes-v2';
const FONTS = 'cluedo-notes-fonts-v1';
const EXTRAS = ['manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700;800&family=Limelight&display=swap';
const HOME = new URL('./', location.href).href;
const FILES = /assets\/[\w.-]+\.(?:js|css)/g;
const built = href => new URL(href).pathname.includes('/assets/');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(EXTRAS)).then(() => fetch(HOME, { cache: 'no-cache' })).then(keepPage).then(() => self.skipWaiting()));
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
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(font(e.request));
  else if (url.origin !== location.origin) return;
  else if (e.request.mode === 'navigate') e.respondWith(openPage(e));
  else if (built(url.href)) e.respondWith(file(url.href));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(e.request)));
});

// Everything skips the HTTP cache: GitHub Pages lets it hold on to a file for 10 minutes.
async function openPage(e) {
  try {
    const page = await fetch(e.request, { cache: 'no-cache' });
    if (page.ok) e.waitUntil(keepPage(page.clone()).catch(() => {})); // the version kept before stays
    return page;
  } catch {
    return caches.match(HOME);
  }
}

// The kept page is replaced only once every file it asks for is here. Then the files it no longer asks for go.
async function keepPage(page) {
  if (!page.ok) throw new Error(`page ${page.status}`);
  const c = await caches.open(CACHE);
  const html = await page.clone().text();
  const wanted = new Set((html.match(FILES) || []).map(a => new URL(a, HOME).href));
  await Promise.all([...wanted].map(async href => {
    await file(href);
    if (!await c.match(href)) throw new Error(`missing ${href}`);
  }));
  await c.put(HOME, page);
  const old = (await c.keys()).filter(r => built(r.url) && !wanted.has(r.url));
  await Promise.all(old.map(r => c.delete(r)));
}

// The page and keepPage often want the same file at the same moment: it is fetched once.
const coming = new Map();
async function file(href) {
  const kept = await (await caches.open(CACHE)).match(href);
  if (kept) return kept;
  if (!coming.has(href)) coming.set(href, fetchFile(href).finally(() => coming.delete(href)));
  return (await coming.get(href)).clone();
}
async function fetchFile(href) {
  const r = await fetch(href, { cache: 'no-cache' });
  if (r.ok) await (await caches.open(CACHE)).put(href, r.clone());
  return r;
}

// Fonts never change at the same address: keep the first copy.
async function font(req) {
  const hit = await caches.match(req, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) {
    const copy = r.clone();
    caches.open(FONTS).then(c => c.put(req, copy)).catch(() => {}); // storage full: the font still loads
  }
  return r;
}

// The first visit loads its fonts before this worker takes over, so fetch them again for offline use.
async function warmFonts() {
  try {
    const css = await (await font(new Request(FONT_CSS, { mode: 'cors' }))).clone().text();
    await Promise.all([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => font(new Request(m[1], { mode: 'cors' }))));
  } catch {
    // offline or blocked: the page falls back to system fonts
  }
}
